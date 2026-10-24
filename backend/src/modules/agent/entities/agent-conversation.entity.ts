import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum MessageRole {
  USER = 'user',
  AGENT = 'agent',
  SYSTEM = 'system',
}

@Entity('agent_conversations')
@Index('idx_agent_conv_org_lead', ['organizationId', 'leadId'])
@Index('idx_agent_conv_org_contact', ['organizationId', 'contactId'])
export class AgentConversation extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @Column({ name: 'company_id', type: 'int', nullable: true })
  companyId: number | null;

  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId: number | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: MessageRole.USER,
  })
  role: MessageRole;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'clarification_options', type: 'jsonb', nullable: true })
  clarificationOptions: {
    id: string;
    label: string;
    field?: string;
    value?: string;
  }[] | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;
}
