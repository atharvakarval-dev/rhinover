import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Email } from './email.entity';

@Entity('email_attachments')
@Index('idx_email_attachments_email_id', ['emailId'])
export class EmailAttachment extends BaseEntity {
    @Column({ name: 'email_id' })
    emailId: number;

    @Column()
    filename: string;

    @Column({ type: 'bigint', default: 0 })
    size: number;

    @Column({ name: 'content_type', nullable: true })
    contentType: string;

    @ManyToOne(() => Email, email => email.emailAttachments, { onDelete: 'CASCADE', orphanedRowAction: 'delete' })
    @JoinColumn({ name: 'email_id' })
    email: Email;
}
