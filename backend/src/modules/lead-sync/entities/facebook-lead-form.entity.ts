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
import { User } from '../../users/entities/user.entity';

@Entity('crm_facebook_lead_forms')
@Unique(['organizationId', 'formId'])
@Index('idx_facebook_lead_forms_form_id', ['formId'])
@Index('idx_facebook_lead_forms_org', ['organizationId'])
export class FacebookLeadForm extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'page_id', length: 128 })
  pageId: string;

  @Column({ name: 'form_id', length: 128 })
  formId: string;

  @Column({ name: 'form_name', length: 255 })
  formName: string;

  @Column({ name: 'field_mapping', type: 'jsonb', default: {} })
  fieldMapping: Record<string, string>;

  @Column({ name: 'auto_assign_user_id', type: 'int', nullable: true })
  autoAssignUserId: number | null;

  @Column({ name: 'default_lead_status', length: 32, default: 'NEW' })
  defaultLeadStatus: string;

  @Column({ default: true })
  enabled: boolean;

  @Column({ name: 'last_synced_at', type: 'timestamptz', nullable: true })
  lastSyncedAt: Date | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'auto_assign_user_id' })
  autoAssignUser: User | null;
}
