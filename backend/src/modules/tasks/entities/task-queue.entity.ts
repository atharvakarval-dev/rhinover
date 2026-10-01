import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';
import { TaskQueueItem } from './task-queue-item.entity';

@Entity('task_queues')
@Index('idx_task_queues_org_created_by', ['organizationId', 'createdBy'])
export class TaskQueue extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 80 })
  name: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'FK_task_queues_organization',
  })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'created_by',
    foreignKeyConstraintName: 'FK_task_queues_user',
  })
  creator: User;

  @OneToMany(() => TaskQueueItem, (item) => item.queue)
  items: TaskQueueItem[];
}
