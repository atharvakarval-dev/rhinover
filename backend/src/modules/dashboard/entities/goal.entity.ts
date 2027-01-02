import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';
import { Pipeline } from '../../pipelines/entities/pipeline.entity';
import { GoalCadence, GoalObject, GoalStatus } from '../enums/goal.enum';

@Entity('goals')
@Index('idx_goals_organization_id', ['organizationId'])
@Index('idx_goals_organization_id_status', ['organizationId', 'status'])
export class Goal extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column({ length: 180 })
  name: string;

  @Column({
    name: 'goal_object',
    type: 'enum',
    enum: GoalObject,
    default: GoalObject.DEAL,
  })
  goalObject: GoalObject;

  @Column({
    name: 'target_amount',
    type: 'decimal',
    precision: 19,
    scale: 2,
  })
  targetAmount: number;

  @Column({
    type: 'enum',
    enum: GoalCadence,
    default: GoalCadence.MONTHLY,
  })
  cadence: GoalCadence;

  @Column({
    type: 'enum',
    enum: GoalStatus,
    default: GoalStatus.ACTIVE,
  })
  status: GoalStatus;

  @Column({ type: 'varchar', length: 3, nullable: true })
  currency: string | null;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'owner_id', type: 'int', nullable: true })
  ownerId: number | null;

  @Column({ name: 'pipeline_id', type: 'int', nullable: true })
  pipelineId: number | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'owner_id' })
  owner: User | null;

  @ManyToOne(() => Pipeline, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'pipeline_id' })
  pipeline: Pipeline | null;
}
