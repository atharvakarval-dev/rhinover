import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Pipeline } from './pipeline.entity';

@Entity('stages')
@Index('idx_stages_pipeline_id', ['pipelineId'])
export class Stage extends BaseEntity {
    @Column()
    name: string;

    @Column({ name: 'pipeline_id' })
    pipelineId: number;

    @Column({ name: 'sequence_no' })
    sequenceNo: number;

    @Column({ default: 0 })
    probability: number;

    @ManyToOne(() => Pipeline, (pipeline) => pipeline.stages, { onDelete: 'CASCADE', orphanedRowAction: 'delete' })
    @JoinColumn({ name: 'pipeline_id' })
    pipeline: Pipeline;
}