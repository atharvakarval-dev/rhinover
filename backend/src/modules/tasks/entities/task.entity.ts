import { Expose } from 'class-transformer';
import { BaseEntity } from 'src/common/entities/base.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { User } from 'src/modules/users/entities/user.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { TaskAssociation } from './task-association.entity';
import { Status } from '../enums/status.enum';
import { RecurrenceRule } from '../enums/recurrence-rule.enum';

@Entity('tasks')
@Index('idx_tasks_organization_id', ['organizationId'])
@Index('idx_tasks_remind_at', ['remindAt'])
@Index('idx_tasks_status', ['status'])
@Index('idx_tasks_organization_id_recurrence_rule', [
  'organizationId',
  'recurrenceRule',
])
export class Task extends BaseEntity {
  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column()
  title: string;

  @Expose()
  @Column()
  type: string;

  @Expose()
  @Column()
  priority: string;

  @Expose()
  @Column({ name: 'assigned_to', nullable: true })
  assignedTo: number;

  @Expose()
  @Column({ name: 'due_on' })
  dueOn: Date;

  @Expose()
  @Column({ name: 'remind_at', nullable: true })
  remindAt: Date;

  @Expose()
  @Column({
    name: 'recurrence_rule',
    type: 'varchar',
    length: 16,
    nullable: true,
  })
  recurrenceRule: RecurrenceRule | null;

  @Expose()
  @Column({ name: 'recurrence_until', type: 'date', nullable: true })
  recurrenceUntil: Date | null;

  @Expose()
  @Column({ type: 'text', nullable: true })
  note: string;

  @Expose()
  @Column({ default: Status.PENDING })
  status: string;

  @Expose()
  @Column({ name: 'completed_by', nullable: true })
  completedBy: number;

  @Expose()
  @Column({ name: 'completed_at', nullable: true })
  completedAt: Date;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_to' })
  assignee: User;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'completed_by' })
  completedByUser: User;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdByUser: User;

  @OneToMany(() => TaskAssociation, (association) => association.task, {
    cascade: true,
  })
  taskAssociations: TaskAssociation[];
}
