import { Expose } from 'class-transformer';
import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AgentDefinition } from 'src/modules/agent/entities/agent-definition.entity';
import { AgentVersion } from 'src/modules/agent/entities/agent-version.entity';
import { AgentTrigger, AgentTriggerType } from 'src/modules/agent/entities/agent-trigger.entity';
import { User } from '../../users/entities/user.entity';
import { AgentRunEvent } from 'src/modules/agent/entities/agent-run-event.entity';

export enum AgentRunStatus {
  QUEUED = 'QUEUED',
  RUNNING = 'RUNNING',
  WAITING_FOR_APPROVAL = 'WAITING_FOR_APPROVAL',
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

@Entity('agent_runs')
@Index('idx_agent_runs_agent_created', ['agentId', 'createdAt'])
@Index('idx_agent_runs_status', ['status'])
export class AgentRun extends BaseEntity {
  @Expose()
  @Column({ name: 'agent_id' })
  agentId: number;

  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ name: 'version_id', type: 'integer', nullable: true })
  versionId: number | null;

  @Expose()
  @Column({ name: 'trigger_id', type: 'integer', nullable: true })
  triggerId: number | null;

  @Expose()
  @Column({ name: 'initiated_by_id', type: 'integer', nullable: true })
  initiatedById: number | null;

  @Expose()
  @Column({
    name: 'trigger_type',
    type: 'enum',
    enum: AgentTriggerType,
    default: AgentTriggerType.MANUAL,
  })
  triggerType: AgentTriggerType;

  @Expose()
  @Column({
    type: 'enum',
    enum: AgentRunStatus,
    default: AgentRunStatus.QUEUED,
  })
  status: AgentRunStatus;

  @Expose()
  @Column({ type: 'jsonb', nullable: true })
  input: Record<string, any> | null;

  @Expose()
  @Column({ type: 'jsonb', nullable: true })
  result: Record<string, any> | null;

  @Expose()
  @Column({ type: 'text', nullable: true })
  summary: string | null;

  @Expose()
  @Column({ name: 'model_id', type: 'varchar', length: 255, nullable: true })
  modelId: string | null;

  @Expose()
  @Column({ name: 'input_tokens', type: 'int', nullable: true })
  inputTokens: number | null;

  @Expose()
  @Column({ name: 'output_tokens', type: 'int', nullable: true })
  outputTokens: number | null;

  @Expose()
  @Column({ name: 'cost_usd', type: 'decimal', precision: 12, scale: 6, nullable: true })
  costUsd: number | null;

  @Expose()
  @Column({ name: 'error_code', type: 'varchar', length: 255, nullable: true })
  errorCode: string | null;

  @Expose()
  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;

  @Expose()
  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt: Date | null;

  @Expose()
  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  @ManyToOne(() => AgentDefinition, (agent) => agent.runs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent: AgentDefinition;

  @ManyToOne(() => AgentVersion, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'version_id' })
  version: AgentVersion | null;

  @ManyToOne(() => AgentTrigger, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'trigger_id' })
  trigger: AgentTrigger | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'initiated_by_id' })
  initiatedBy: User | null;

  @Expose()
  @OneToMany(() => AgentRunEvent, (event) => event.run)
  events: AgentRunEvent[];
}
