import { Entity, Column, Index, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('files')
@Index('idx_files_organization_id', ['organizationId'])
@Index('idx_files_trackable_id_trackable_type', ['trackableId', 'trackableType'])
@Index('idx_files_organization_id_trackable_id_trackable_type', ['organizationId', 'trackableId', 'trackableType'])
@Unique('uq_files_uuid_name', ['uuidName'])
export class File extends BaseEntity {
    @Column({ name: 'organization_id' })
    organizationId: number;

    @Column({ name: 'trackable_id' })
    trackableId: number;
    
    @Column({ name: 'trackable_type'})
    trackableType: string;

    @Column({ default: 'Attachment' })
    context: string;

    @Column({ name: 'original_name' })
    originalName: string;

    @Column({ name: 'uuid_name' })
    uuidName: string;

    @Column()
    extension: string;

    @Column({ name: 'size', type: 'bigint' })
    size: number;

    @Column({ name: 'content_type' })
    contentType: string;
}
