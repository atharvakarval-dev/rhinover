import { Expose } from 'class-transformer';
import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';
import { AgentVersion } from 'src/modules/agent/entities/agent-version.entity';
import { AgentTrigger } from 'src/modules/agent/entities/agent-trigger.entity';
import { AgentRun } from 'src/modules/agent/entities/agent-run.entity';

export enum AgentDefinitionStatus {
  DRAFT = 'DRAFT',
  DEPLOYING = 'DEPLOYING',
  LIVE = 'LIVE',
  PAUSED = 'PAUSED',
  ARCHIVED = 'ARCHIVED',
}

@Entity('agent_definitions')
@Index('idx_agent_definitions_org_status', ['organizationId', 'status'])
@Index('idx_agent_definitions_created_by', ['createdById'])
export class AgentDefinition extends BaseEntity {
  @Expose()
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column()
  name: string;

  @Expose()
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Expose()
  @Column({
    type: 'enum',
    enum: AgentDefinitionStatus,
    default: AgentDefinitionStatus.DRAFT,
  })
  status: AgentDefinitionStatus;

  @Expose()
  @Column({ name: 'created_by_id' })
  createdById: number;

  @Expose()
  @Column({ name: 'current_version_id', type: 'integer', nullable: true })
  currentVersionId: number | null;

  @Expose()
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true })
  archivedAt: Date | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'created_by_id' })
  creator?: User;

  @OneToMany(() => AgentVersion, (version: AgentVersion) => version.agent)
  versions: AgentVersion[];

  @OneToMany(() => AgentTrigger, (trigger: AgentTrigger) => trigger.agent)
  triggers: AgentTrigger[];

  @OneToMany(() => AgentRun, (run: AgentRun) => run.agent)
  runs: AgentRun[];
}
