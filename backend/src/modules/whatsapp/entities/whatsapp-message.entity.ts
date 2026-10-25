import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';
import { Lead } from '../../leads/entities/lead.entity';
import { Deal } from '../../deals/entities/deal.entity';
import { Contact } from '../../contacts/entities/contact.entity';

export enum WhatsAppMessageDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound',
}

export enum WhatsAppMessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
}

@Entity('crm_whatsapp_messages')
@Index('idx_whatsapp_messages_org', ['organizationId'])
@Index('idx_whatsapp_messages_lead', ['leadId'])
@Index('idx_whatsapp_messages_deal', ['dealId'])
@Index('idx_whatsapp_messages_contact', ['contactId'])
@Index('idx_whatsapp_messages_wamid', ['messageId'])
export class WhatsAppMessage extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'message_id', type: 'varchar', length: 128, nullable: true })
  messageId: string | null;

  @Column({
    type: 'enum',
    enum: WhatsAppMessageDirection,
    default: WhatsAppMessageDirection.OUTBOUND,
  })
  direction: WhatsAppMessageDirection;

  @Column({ name: 'from_number', type: 'varchar', length: 32 })
  fromNumber: string;

  @Column({ name: 'to_number', type: 'varchar', length: 32 })
  toNumber: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ name: 'media_url', type: 'text', nullable: true })
  mediaUrl: string | null;

  @Column({ name: 'media_type', type: 'varchar', length: 32, nullable: true })
  mediaType: string | null;

  @Column({
    type: 'enum',
    enum: WhatsAppMessageStatus,
    default: WhatsAppMessageStatus.SENT,
  })
  status: WhatsAppMessageStatus;

  @Column({ name: 'template_name', type: 'varchar', length: 128, nullable: true })
  templateName: string | null;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @Column({ name: 'sender_id', type: 'int', nullable: true })
  senderId: number | null;

  @Column({ name: 'sent_at', type: 'timestamp with time zone', default: () => 'CURRENT_TIMESTAMP' })
  sentAt: Date;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'sender_id' })
  sender: User | null;

  @ManyToOne(() => Lead, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'lead_id' })
  lead: Lead | null;

  @ManyToOne(() => Deal, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'deal_id' })
  deal: Deal | null;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'contact_id' })
  contact: Contact | null;
}
