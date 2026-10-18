import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum TaskKind {
  BRAND = 'brand',
  PORTRAIT = 'portrait',
  RESEARCH = 'research',
  BRIEF = 'brief',
  RECHECK = 'recheck',
  IDENTIFY = 'identify',
}

export enum TaskLane {
  VISIBLE = 'visible',
  RESEARCH = 'research',
}

export enum TaskStatus {
  PENDING = 'pending',
  CLAIMED = 'claimed',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('agent_tasks')
@Index('idx_agent_tasks_claim', ['status', 'dueAt', 'priority'])
@Index('idx_agent_tasks_org', ['organizationId', 'status'])
export class AgentTask extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Column({
    type: 'varchar',
    length: 32,
    default: TaskKind.RESEARCH,
  })
  kind: TaskKind;

  @Column({
    type: 'varchar',
    length: 16,
    default: TaskLane.RESEARCH,
  })
  lane: TaskLane;

  @Column({ type: 'int', default: 100 })
  priority: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: TaskStatus.PENDING,
  })
  status: TaskStatus;

  @Column({ name: 'lease_expires_at', type: 'timestamptz', nullable: true })
  leaseExpiresAt: Date | null;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({ name: 'max_attempts', type: 'int', default: 3 })
  maxAttempts: number;

  @Column({ name: 'due_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  dueAt: Date;

  @Column({ name: 'last_error', type: 'text', nullable: true })
  lastError: string | null;

  @Column({ type: 'jsonb', nullable: true })
  payload: Record<string, any> | null;

  @Column({ type: 'jsonb', nullable: true })
  result: Record<string, any> | null;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;
}
