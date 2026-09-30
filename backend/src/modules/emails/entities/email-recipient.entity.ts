import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Email } from './email.entity';
import { RecipientType } from '../enums/recipient-type.enum';

@Entity('email_recipients')
@Index('idx_email_recipients_email_id', ['emailId'])
@Index('idx_email_recipients_type', ['type'])
export class EmailRecipient extends BaseEntity {
    @Column({ name: 'email_id' })
    emailId: number;

    @Column({ name: 'email' })
    recipientEmail: string;

    @Column({ name: 'name', nullable: true })
    recipientName: string;

    @Column({ default: RecipientType.TO })
    type: string;

    @ManyToOne(() => Email, email => email.recipients, { onDelete: 'CASCADE', orphanedRowAction: 'delete' })
    @JoinColumn({ name: 'email_id' })
    email: Email;
}
