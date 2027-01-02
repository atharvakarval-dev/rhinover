import { Expose } from 'class-transformer';
import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Pipeline } from './pipeline.entity';

@Entity('stages')
@Index('idx_stages_pipeline_id', ['pipelineId'])
export class Stage extends BaseEntity {
  @Expose()
  @Column()
  name: string;

  @Expose()
  @Column({ name: 'pipeline_id' })
  pipelineId: number;

  @Expose()
  @Column({ name: 'sequence_no' })
  sequenceNo: number;

  @Expose()
  @Column({ default: 0 })
  probability: number;

  @Expose()
  @Column({ name: 'max_dwell_hours', type: 'int', nullable: true })
  maxDwellHours: number | null;

  @ManyToOne(() => Pipeline, (pipeline) => pipeline.stages, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'pipeline_id' })
  pipeline: Pipeline;
}
