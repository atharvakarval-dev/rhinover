import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { AgentDefinitionStatus } from '../entities/agent-definition.entity';
import { AgentTriggerType } from '../entities/agent-trigger.entity';

export class CreateAgentDefinitionDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateAgentDefinitionDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(AgentDefinitionStatus)
  status?: AgentDefinitionStatus;
}

export class CreateAgentVersionDto {
  @IsNotEmpty()
  @IsString()
  instructions: string;

  @IsOptional()
  @IsObject()
  manifest?: Record<string, any>;

  @IsOptional()
  @IsString()
  modelId?: string;

  @IsOptional()
  @IsObject()
  sandboxPolicy?: Record<string, any>;
}

export class CreateAgentTriggerDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEnum(AgentTriggerType)
  type: AgentTriggerType;

  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}

export class UpdateAgentTriggerDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}

export class RunAgentDto {
  @IsOptional()
  @IsObject()
  input?: Record<string, any>;
}
