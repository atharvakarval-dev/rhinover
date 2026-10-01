import { BaseEntity } from 'src/common/entities/base.entity';
import { Task } from './task.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { TrackableType } from '../enums/trackable-type.enum';

@Entity('task_associations')
@Unique('uq_task_associations_task_id_trackable_id_trackable_type', [
  'taskId',
  'trackableId',
  'trackableType',
])
@Index('idx_task_associations_task_id', ['taskId'])
@Index('idx_task_associations_trackable_id_trackable_type', [
  'trackableId',
  'trackableType',
])
export class TaskAssociation extends BaseEntity {
  @Column({ name: 'task_id' })
  taskId: number;

  @Column({ name: 'trackable_id' })
  trackableId: number;

  @Column({ name: 'trackable_type', type: 'varchar' })
  trackableType: TrackableType;

  @ManyToOne(() => Task, (task) => task.taskAssociations, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'task_id' })
  task: Task;
}
