import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('crm_whatsapp_settings')
@Index('idx_whatsapp_settings_org', ['organizationId'], { unique: true })
export class WhatsAppSettings extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'waba_id', type: 'varchar', length: 64, nullable: true })
  wabaId: string | null;

  @Column({ name: 'phone_number_id', type: 'varchar', length: 64, nullable: true })
  phoneNumberId: string | null;

  @Column({ name: 'access_token', type: 'varchar', length: 512, nullable: true })
  accessToken: string | null;

  @Column({ name: 'webhook_verify_token', type: 'varchar', length: 128, nullable: true })
  webhookVerifyToken: string | null;

  @Column({ name: 'business_phone_number', type: 'varchar', length: 32, nullable: true })
  businessPhoneNumber: string | null;

  @Column({ default: false })
  enabled: boolean;

  @Column({ name: 'auto_reply_enabled', default: true })
  autoReplyEnabled: boolean;

  @Column({
    name: 'auto_reply_template',
    type: 'text',
    default:
      'Hi {{firstName}}, thank you for reaching out to {{companyName}}! We have received your inquiry regarding "{{requirement}}" and our team will connect with you shortly.',
  })
  autoReplyTemplate: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
