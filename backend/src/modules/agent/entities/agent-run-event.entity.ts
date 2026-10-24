import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AgentRun } from 'src/modules/agent/entities/agent-run.entity';

@Entity('agent_run_events')
@Index('idx_agent_run_events_run_sequence', ['runId', 'sequence'], { unique: true })
export class AgentRunEvent extends BaseEntity {
  @Column({ name: 'run_id' })
  runId: number;

  @Column({ type: 'int' })
  sequence: number;

  @Column()
  type: string;

  @Column({ type: 'jsonb' })
  data: Record<string, any>;

  @Column({ name: 'emitted_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  emittedAt: Date;

  @ManyToOne(() => AgentRun, (run) => run.events, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'run_id' })
  run: AgentRun;
}
