"use client";

import React, { useState, useEffect } from "react";
import {
  KeyRound,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useAiSettingsApi } from "@/hooks/http-api/agent/useAiSettingsApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

const PROVIDER_OPTIONS = [
  {
    id: "openai",
    name: "OpenAI",
    defaultModel: "gpt-4o-mini",
    placeholder: "sk-proj-...",
    keyHelpUrl: "https://platform.openai.com/api-keys",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    defaultModel: "gemini-1.5-flash",
    placeholder: "AIzaSy...",
    keyHelpUrl: "https://aistudio.google.com/app/apikey",
  },
  {
    id: "anthropic",
    name: "Anthropic Claude",
    defaultModel: "claude-3-5-sonnet-20241022",
    placeholder: "sk-ant-...",
    keyHelpUrl: "https://console.anthropic.com/settings/keys",
  },
  {
    id: "openrouter",
    name: "OpenRouter (Llama/Mistral)",
    defaultModel: "meta-llama/llama-3.3-70b-instruct",
    placeholder: "sk-or-...",
    keyHelpUrl: "https://openrouter.ai/keys",
  },
];

export const AiSettingsCard: React.FC = () => {
  const { data: settings, isLoading, updateSettings, isUpdating, testKey, isTesting } =
    useAiSettingsApi();

  const [provider, setProvider] = useState("openai");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");
  const [baseUrl, setBaseUrl] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<{
    valid?: boolean;
    message?: string;
  } | null>(null);

  useEffect(() => {
    if (settings) {
      setProvider(settings.provider || "openai");
      setModel(settings.model || "gpt-4o-mini");
      setBaseUrl(settings.baseUrl || "");
    }
  }, [settings]);

  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider);
    const opt = PROVIDER_OPTIONS.find((p) => p.id === newProvider);
    if (opt) {
      setModel(opt.defaultModel);
    }
    setTestStatus(null);
  };

  const currentProviderOpt =
    PROVIDER_OPTIONS.find((p) => p.id === provider) || PROVIDER_OPTIONS[0];

  const handleTestKey = async () => {
    if (!apiKey.trim()) {
      toast.error("Please enter an API key to test.", { id: "ai-key-test" });
      return;
    }

    try {
      setTestStatus(null);
      toast.loading(`Testing connection to ${currentProviderOpt.name}...`, {
        id: "ai-key-test",
      });
      const res = await testKey({
        provider,
        apiKey: apiKey.trim(),
        model,
        baseUrl: baseUrl.trim() || undefined,
      });

      setTestStatus(res);
      if (res.valid) {
        toast.success(res.message, { id: "ai-key-test" });
      } else {
        toast.error(res.message, { id: "ai-key-test" });
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || "Key test failed";
      setTestStatus({ valid: false, message: msg });
      toast.error(msg, { id: "ai-key-test" });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      provider,
      apiKey: apiKey.trim() ? apiKey.trim() : undefined,
      model,
      baseUrl: baseUrl.trim() || undefined,
      enabled: true,
    });
    setApiKey(""); // clear plain text after submission
  };

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-charcoal-100 bg-white p-6 shadow-sm">
        <Spinner className="size-6 text-spruce-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-charcoal-100 bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-1 border-b border-charcoal-100 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg bg-spruce-50 text-spruce-800 border border-spruce-100">
              <KeyRound className="size-4.5 text-spruce-700" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-spruce-950">
                Bring Your Own AI Key (BYOK)
              </h3>
              <p className="text-xs text-spruce-mist">
                Run autonomous research agents and copilot drafts using your own LLM account and quota.
              </p>
            </div>
          </div>

          <div>
            {settings?.hasKey ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                Active: {settings.provider}/{settings.model}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-50 px-3 py-1 text-xs font-medium text-charcoal-600 border border-charcoal-200">
                <AlertCircle className="size-3.5 text-amber-600" />
                No Key Set (Using Heuristic Fallback)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="flex flex-col gap-5">
        {/* Provider selection tabs */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-spruce-900">
            Select Your AI Provider
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PROVIDER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleProviderChange(opt.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-3 text-center transition-all cursor-pointer ${
                  provider === opt.id
                    ? "border-spruce-700 bg-spruce-50/70 text-spruce-900 font-medium shadow-xs"
                    : "border-charcoal-200 bg-white text-charcoal-700 hover:bg-charcoal-50"
                }`}
              >
                <span className="text-xs">{opt.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* API Key field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-spruce-900">
              {currentProviderOpt.name} API Key
            </label>
            <a
              href={currentProviderOpt.keyHelpUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[11px] text-emerald-700 hover:underline"
            >
              Get API key <ExternalLink className="size-3" />
            </a>
          </div>

          <div className="relative">
            <Input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={
                settings?.maskedKey
                  ? `Configured: ${settings.maskedKey} (enter new key to update)`
                  : currentProviderOpt.placeholder
              }
              className="pr-10 text-xs h-9 bg-charcoal-50/40"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-700"
            >
              {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <p className="text-[11px] text-spruce-mist">
            Your key is encrypted and stored in your isolated organization database. Only used for your team&apos;s requests.
          </p>
        </div>

        {/* Model selection */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-spruce-900">
              Model Name
            </label>
            <Input
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder={currentProviderOpt.defaultModel}
              className="text-xs h-9 bg-charcoal-50/40 font-mono"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-spruce-900">
              Custom Base URL <span className="font-normal text-spruce-mist">(Optional)</span>
            </label>
            <Input
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="e.g. http://localhost:11434/v1 or https://openrouter.ai/api/v1"
              className="text-xs h-9 bg-charcoal-50/40 font-mono"
            />
          </div>
        </div>

        {/* Test status banner */}
        {testStatus && (
          <div
            className={`flex items-center gap-2.5 rounded-lg p-3 text-xs leading-relaxed border transition-all ${
              testStatus.valid
                ? "border-emerald-500/30 bg-[#00191c] text-emerald-100 shadow-[0_4px_16px_-2px_rgba(0,25,28,0.5)]"
                : "border-red-500/30 bg-[#00191c] text-red-100 shadow-[0_4px_16px_-2px_rgba(0,25,28,0.5)]"
            }`}
          >
            {testStatus.valid ? (
              <CheckCircle2 className="size-4 shrink-0 text-[#abffae] drop-shadow-[0_0_6px_rgba(171,255,174,0.6)]" />
            ) : (
              <AlertCircle className="size-4 shrink-0 text-[#ff6b6b] drop-shadow-[0_0_6px_rgba(255,107,107,0.6)]" />
            )}
            <span className="font-medium tracking-[0.01em]">{testStatus.message}</span>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center justify-between border-t border-charcoal-100 pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTestKey}
            disabled={isTesting || !apiKey.trim()}
            className="h-8 gap-1.5 text-xs border-charcoal-300"
          >
            <Zap className={`size-3.5 text-amber-600 ${isTesting ? "animate-pulse" : ""}`} />
            {isTesting ? "Testing key..." : "Test Connection"}
          </Button>

          <Button
            type="submit"
            size="sm"
            disabled={isUpdating}
            className="h-8 bg-spruce-800 hover:bg-spruce-900 text-white text-xs gap-1.5"
          >
            <Sparkles className="size-3.5" />
            {isUpdating ? "Saving..." : "Save AI Configuration"}
          </Button>
        </div>
      </form>
    </div>
  );
};
