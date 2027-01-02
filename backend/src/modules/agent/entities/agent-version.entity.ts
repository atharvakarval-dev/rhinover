import { Expose } from 'class-transformer';
import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AgentDefinition } from 'src/modules/agent/entities/agent-definition.entity';
import { User } from '../../users/entities/user.entity';

export enum AgentVersionStatus {
  DRAFT = 'DRAFT',
  READY = 'READY',
  DEPLOYED = 'DEPLOYED',
}

@Entity('agent_versions')
@Index('idx_agent_versions_agent_number', ['agentId', 'versionNumber'], { unique: true })
export class AgentVersion extends BaseEntity {
  @Expose()
  @Column({ name: 'agent_id' })
  agentId: number;

  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ name: 'version_number', type: 'int' })
  versionNumber: number;

  @Expose()
  @Column({
    type: 'enum',
    enum: AgentVersionStatus,
    default: AgentVersionStatus.DRAFT,
  })
  status: AgentVersionStatus;

  @Expose()
  @Column({ type: 'text' })
  instructions: string;

  @Expose()
  @Column({ type: 'jsonb', default: {} })
  manifest: Record<string, any>;

  @Expose()
  @Column({ name: 'model_id', default: 'gemini-2.0-flash' })
  modelId: string;

  @Expose()
  @Column({ name: 'sandbox_policy', type: 'jsonb', default: {} })
  sandboxPolicy: Record<string, any>;

  @Expose()
  @Column({ name: 'created_by_id' })
  createdById: number;

  @Expose()
  @Column({ name: 'deployed_at', type: 'timestamptz', nullable: true })
  deployedAt: Date | null;

  @ManyToOne(() => AgentDefinition, (agent) => agent.versions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent: AgentDefinition;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'created_by_id' })
  creator?: User;
}
