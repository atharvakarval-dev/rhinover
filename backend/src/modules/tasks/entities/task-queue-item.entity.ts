import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Task } from './task.entity';
import { TaskQueue } from './task-queue.entity';

@Entity('task_queue_items')
@Unique('uq_task_queue_items_queue_task', ['queueId', 'taskId'])
@Index('idx_task_queue_items_org_queue_position', [
  'organizationId',
  'queueId',
  'position',
])
export class TaskQueueItem extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'queue_id' })
  queueId: number;

  @Column({ name: 'task_id' })
  taskId: number;

  @Column({ type: 'integer' })
  position: number;

  @ManyToOne(() => TaskQueue, (queue) => queue.items, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'queue_id',
    foreignKeyConstraintName: 'FK_task_queue_items_queue',
  })
  queue: TaskQueue;

  @ManyToOne(() => Task, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'task_id',
    foreignKeyConstraintName: 'FK_task_queue_items_task',
  })
  task: Task;
}
