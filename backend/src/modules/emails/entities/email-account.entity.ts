import {
  Entity,
  Column,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { Email } from './email.entity';
import { EmailProvider } from '../enums/email-provider.enum';

@Entity('email_accounts')
@Index('idx_email_accounts_organization_id', ['organizationId'])
@Index('idx_email_accounts_user_id', ['userId'])
@Index('idx_email_accounts_email', ['email'])
export class EmailAccount extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column()
  email: string;

  @Column({ nullable: true })
  name: string;

  @Column({ type: 'varchar' })
  provider: EmailProvider;

  @Column({ name: 'access_token', type: 'text', nullable: true })
  accessToken: string;

  @Column({ name: 'access_token_expires_at', nullable: true })
  accessTokenExpiresAt: Date;

  @Column({ name: 'refresh_token', type: 'text', nullable: true })
  refreshToken: string;

  @Column({ name: 'smtp_host', nullable: true })
  smtpHost: string;

  @Column({ name: 'smtp_port', nullable: true })
  smtpPort: number;

  @Column({ name: 'smtp_username', nullable: true })
  smtpUsername: string;

  @Column({ name: 'smtp_password', nullable: true })
  smtpPassword: string;

  @Column({ name: 'smtp_secure', nullable: true })
  smtpSecure: boolean;

  @Column({ name: 'imap_host', nullable: true })
  imapHost: string;

  @Column({ name: 'imap_port', nullable: true })
  imapPort: number;

  @Column({ name: 'imap_username', nullable: true })
  imapUsername: string;

  @Column({ name: 'imap_password', nullable: true })
  imapPassword: string;

  @Column({ name: 'imap_secure', nullable: true })
  imapSecure: boolean;

  @Column({ name: 'trust_invalid_certificate', default: false })
  trustInvalidCertificate: boolean;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @OneToMany(() => Email, (email) => email.emailAccount)
  emails: Email[];
}
