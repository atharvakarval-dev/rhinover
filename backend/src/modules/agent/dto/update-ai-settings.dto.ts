import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateAiSettingsDto {
  @IsNotEmpty()
  @IsString()
  provider: string; // openai | gemini | anthropic | openrouter | ollama | groq

  @IsOptional()
  @IsString()
  apiKey?: string;

  @IsNotEmpty()
  @IsString()
  model: string;

  @IsOptional()
  @IsString()
  baseUrl?: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
