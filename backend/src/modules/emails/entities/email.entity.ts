import {
  Entity,
  Column,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { EmailAccount } from './email-account.entity';
import { EmailRecipient } from './email-recipient.entity';
import { EmailAssociation } from './email-association.entity';
import { EmailAttachment } from './email-attachment.entity';
import { EmailStatus } from '../enums/email-status.enum';
import { EmailDirection } from '../enums/email-direction.enum';

@Entity('emails')
@Index('idx_emails_organization_id', ['organizationId'])
export class Email extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'email_account_id', nullable: true })
  emailAccountId: number;

  @Column({ name: 'message_id', nullable: true })
  messageId: string;

  @Column({ name: 'from_email' })
  fromEmail: string;

  @Column({ name: 'from_name', nullable: true })
  fromName: string;

  @Column()
  subject: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ name: 'body_json', type: 'jsonb', default: '{}' })
  bodyJson: Record<string, unknown>;

  @Column({ type: 'varchar', default: EmailStatus.DRAFT })
  status: EmailStatus;

  @Column({ type: 'varchar', default: EmailDirection.OUTBOUND })
  direction: EmailDirection;

  @Column({ name: 'sent_at', nullable: true })
  sentAt: Date;

  @Column({ name: 'clicks', type: 'int', default: 0 })
  clicks: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => EmailAccount, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'email_account_id' })
  emailAccount: EmailAccount;

  @OneToMany(() => EmailRecipient, (recipient) => recipient.email, {
    cascade: true,
  })
  recipients: EmailRecipient[];

  @OneToMany(() => EmailAssociation, (association) => association.email, {
    cascade: true,
  })
  emailAssociations: EmailAssociation[];

  @OneToMany(() => EmailAttachment, (attachment) => attachment.email, {
    cascade: true,
  })
  emailAttachments: EmailAttachment[];
}
