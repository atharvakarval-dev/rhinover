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

export enum AgentTriggerType {
  MANUAL = 'MANUAL',
  SCHEDULE = 'SCHEDULE',
  EVENT = 'EVENT',
  WEBHOOK = 'WEBHOOK',
}

@Entity('agent_triggers')
@Index('idx_agent_triggers_agent_enabled', ['agentId', 'enabled'])
export class AgentTrigger extends BaseEntity {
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
  @Column({
    type: 'enum',
    enum: AgentTriggerType,
    default: AgentTriggerType.MANUAL,
  })
  type: AgentTriggerType;

  @Expose()
  @Column()
  name: string;

  @Expose()
  @Column({ type: 'jsonb', default: {} })
  config: Record<string, any>;

  @Expose()
  @Column({ default: false })
  enabled: boolean;

  @Expose()
  @Column({ name: 'next_run_at', type: 'timestamptz', nullable: true })
  nextRunAt: Date | null;

  @Expose()
  @Column({ name: 'last_run_at', type: 'timestamptz', nullable: true })
  lastRunAt: Date | null;

  @Expose()
  @Column({ name: 'created_by_id' })
  createdById: number;

  @ManyToOne(() => AgentDefinition, (agent) => agent.triggers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent: AgentDefinition;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'created_by_id' })
  creator?: User;
}
