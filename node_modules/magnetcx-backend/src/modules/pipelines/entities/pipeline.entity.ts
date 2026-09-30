import { Entity, Column, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { Stage } from './stage.entity';

@Entity('pipelines')
@Index('idx_pipelines_organization_id', ['organizationId'])
export class Pipeline extends BaseEntity {
    @Column()
    name: string;

    @Column({ name: 'organization_id' })
    organizationId: number;

    @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'organization_id' })
    organization: Organization;

    @OneToMany(() => Stage, (stage) => stage.pipeline, { cascade: true })
    stages: Stage[];
}