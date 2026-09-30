import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';

@Entity('notifications')
@Index('idx_notifications_organization_id_user_id', ['organizationId', 'userId'])
@Index('idx_notifications_user_id_is_read', ['userId', 'isRead'])
export class Notification extends BaseEntity {
    @Column({ name: 'organization_id' })
    organizationId: number;

    /** Recipient of the notification. */
    @Column({ name: 'user_id' })
    userId: number;

    @Column({ length: 255 })
    title: string;

    @Column({ type: 'text', nullable: true })
    message: string;

    /** Free-form type tag, e.g. 'calendly.booking', 'deal.stale'. */
    @Column({ length: 64 })
    type: string;

    @Column({ name: 'is_read', default: false })
    isRead: boolean;

    @Column({ type: 'jsonb', nullable: true })
    meta: Record<string, any>;

    @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'organization_id' })
    organization: Organization;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;
}
