import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('crm_whatsapp_templates')
@Index('idx_whatsapp_templates_org', ['organizationId'])
export class WhatsAppTemplate extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 120 })
  name: string;

  @Column({ length: 64, default: 'INBOUND_INQUIRY' })
  category: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
