import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('crm_facebook_pages')
@Unique(['organizationId', 'pageId'])
@Index('idx_facebook_pages_page_id', ['pageId'])
@Index('idx_facebook_pages_org', ['organizationId'])
export class FacebookPage extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'page_id', length: 128 })
  pageId: string;

  @Column({ name: 'page_name', length: 255 })
  pageName: string;

  @Column({ name: 'access_token', type: 'text' })
  accessToken: string;

  @Column({ nullable: true, length: 128 })
  category: string;

  @Column({ default: true })
  enabled: boolean;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
