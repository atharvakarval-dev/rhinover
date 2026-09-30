import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('sdk_api_keys')
@Index('idx_sdk_api_keys_api_key', ['apiKey'], { unique: true })
@Index('idx_sdk_api_keys_organization_id', ['organizationId'])
export class SdkApiKey extends BaseEntity {
    @Column({ name: 'api_key' })
    apiKey: string;

    @Column({ name: 'organization_id' })
    organizationId: number;

    @Column({ name: 'pipeline_id', nullable: true })
    pipelineId: number;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'organization_id' })
    organization: Organization;
}
