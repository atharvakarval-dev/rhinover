import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AgentAiSettings } from './entities/agent-ai-settings.entity';
import { TestAiKeyDto } from './dto/test-ai-key.dto';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ResolvedAiConfig {
  provider: string;
  apiKey?: string;
  model: string;
  baseUrl?: string;
}

export interface ChatCompletionOptions {
  messages: ChatMessage[];
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  config?: ResolvedAiConfig;
}

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Resolves AI provider config.
   * Prioritizes the customer's own Organization settings (BYOK).
   * Falls back to server .env if no customer key is set.
   */
  resolveConfig(orgSettings?: AgentAiSettings | null): ResolvedAiConfig {
    if (orgSettings?.enabled && orgSettings?.apiKey) {
      return {
        provider: orgSettings.provider.toLowerCase(),
        apiKey: orgSettings.apiKey,
        model: orgSettings.model,
        baseUrl: orgSettings.baseUrl || undefined,
      };
    }

    // Server fallback (if admin configured server keys, otherwise 'none')
    const serverProvider = (
      this.configService.get<string>('AI_PROVIDER') ||
      (this.configService.get<string>('OPENAI_API_KEY') ? 'openai' : null) ||
      (this.configService.get<string>('GEMINI_API_KEY') ? 'gemini' : null) ||
      (this.configService.get<string>('ANTHROPIC_API_KEY') ? 'anthropic' : null) ||
      'none'
    ).toLowerCase();

    const serverKey =
      this.configService.get<string>('AI_API_KEY') ||
      this.configService.get<string>('OPENAI_API_KEY') ||
      this.configService.get<string>('GEMINI_API_KEY') ||
      this.configService.get<string>('ANTHROPIC_API_KEY');

    return {
      provider: serverProvider,
      apiKey: serverKey || undefined,
      model: this.configService.get<string>('AI_MODEL') || 'gpt-4o-mini',
      baseUrl: this.configService.get<string>('AI_BASE_URL') || undefined,
    };
  }

  /**
   * Single prompt completion
   */
  async complete(
    prompt: string,
    systemPrompt?: string,
    config?: ResolvedAiConfig,
  ): Promise<string | null> {
    const messages: ChatMessage[] = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    return this.chatCompletion({ messages, systemPrompt, config });
  }

  /**
   * Multi-turn chat completion using resolved tenant config
   */
  async chatCompletion(options: ChatCompletionOptions): Promise<string | null> {
    const config = options.config || this.resolveConfig(null);
    const { provider, apiKey, model, baseUrl } = config;

    if (provider === 'none' || !apiKey) {
      this.logger.debug(
        '[LlmService] No customer or server AI key configured. Using heuristic synthesis.',
      );
      return null;
    }

    try {
      if (provider === 'gemini') {
        return await this.callGemini(options, apiKey, model);
      } else if (provider === 'anthropic') {
        return await this.callAnthropic(options, apiKey, model);
      } else {
        // OpenAI or OpenAI-compatible (OpenRouter, Groq, Ollama)
        return await this.callOpenAiCompatible(options, apiKey, model, baseUrl, provider);
      }
    } catch (err: any) {
      this.logger.error(`[LlmService] Call to ${provider} failed: ${err.message}`);
      return null;
    }
  }

  /**
   * Test/probe a customer's candidate API key
   */
  async testKey(dto: TestAiKeyDto): Promise<{ valid: boolean; message: string }> {
    const provider = dto.provider.toLowerCase();
    const model = dto.model || (provider === 'gemini' ? 'gemini-1.5-flash' : provider === 'anthropic' ? 'claude-3-5-sonnet-20241022' : 'gpt-4o-mini');
    const testOptions: ChatCompletionOptions = {
      messages: [{ role: 'user', content: 'Ping. Reply with "pong".' }],
      maxTokens: 10,
      temperature: 0.1,
      config: {
        provider,
        apiKey: dto.apiKey,
        model,
        baseUrl: dto.baseUrl,
      },
    };

    try {
      const reply = await this.chatCompletion(testOptions);
      if (reply) {
        return { valid: true, message: `Successfully connected to ${provider} (${model})!` };
      }
      return { valid: false, message: `No response received from ${provider}. Check your API key.` };
    } catch (err: any) {
      return { valid: false, message: err.message || `Failed to verify ${provider} API key.` };
    }
  }

  /**
   * Calls Google Gemini REST API
   */
  private async callGemini(
    options: ChatCompletionOptions,
    apiKey: string,
    model: string,
  ): Promise<string | null> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const contents = options.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

    const systemInstruction = options.systemPrompt
      ? { parts: [{ text: options.systemPrompt }] }
      : undefined;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction,
        generationConfig: {
          temperature: options.temperature ?? 0.4,
          maxOutputTokens: options.maxTokens ?? 1500,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API error [${res.status}]: ${errText}`);
    }

    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
  }

  /**
   * Calls Anthropic Claude Messages API
   */
  private async callAnthropic(
    options: ChatCompletionOptions,
    apiKey: string,
    model: string,
  ): Promise<string | null> {
    const url = 'https://api.anthropic.com/v1/messages';

    const messages = options.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        system: options.systemPrompt,
        messages,
        max_tokens: options.maxTokens ?? 1500,
        temperature: options.temperature ?? 0.4,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Anthropic API error [${res.status}]: ${errText}`);
    }

    const data = await res.json();
    return data.content?.[0]?.text?.trim() ?? null;
  }

  /**
   * Calls OpenAI or OpenAI-compatible API
   */
  private async callOpenAiCompatible(
    options: ChatCompletionOptions,
    apiKey: string,
    model: string,
    customBaseUrl?: string,
    provider?: string,
  ): Promise<string | null> {
    let baseUrl =
      customBaseUrl ||
      this.configService.get<string>('AI_BASE_URL') ||
      (provider === 'openrouter'
        ? 'https://openrouter.ai/api/v1'
        : 'https://api.openai.com/v1');

    baseUrl = baseUrl.replace(/\/+$/, '');
    const url = `${baseUrl}/chat/completions`;

    const formattedMessages = options.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: formattedMessages,
        temperature: options.temperature ?? 0.4,
        max_tokens: options.maxTokens ?? 1500,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI-compatible error [${res.status}]: ${errText}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() ?? null;
  }

  /**
   * Request JSON output
   */
  async generateJson<T>(
    prompt: string,
    systemPrompt?: string,
    config?: ResolvedAiConfig,
  ): Promise<T | null> {
    const fullSystemPrompt = `${systemPrompt || ''}\nIMPORTANT: Respond with VALID JSON ONLY. Do not wrap in markdown quotes or backticks. Return a raw JSON object.`.trim();
    const raw = await this.complete(prompt, fullSystemPrompt, config);
    if (!raw) return null;

    try {
      const clean = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      return JSON.parse(clean) as T;
    } catch (err: any) {
      this.logger.warn(`Failed to parse AI JSON response: ${err.message}`);
      return null;
    }
  }
}
