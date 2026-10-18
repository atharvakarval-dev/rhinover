import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('crm_agent_ai_settings')
@Index('idx_agent_ai_settings_org', ['organizationId'], { unique: true })
export class AgentAiSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', unique: true })
  organizationId: number;

  @Column({ length: 32, default: 'openai' })
  provider: string; // openai | gemini | anthropic | openrouter | ollama | groq

  @Column({ name: 'api_key', type: 'text', nullable: true })
  apiKey: string | null;

  @Column({ length: 64, default: 'gpt-4o-mini' })
  model: string;

  @Column({ name: 'base_url', type: 'text', nullable: true })
  baseUrl: string | null;

  @Column({ default: true })
  enabled: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
