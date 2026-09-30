import { BaseEntity } from "src/common/entities/base.entity";
import { Organization } from "src/modules/organizations/entities/organization.entity";
import { User } from "src/modules/users/entities/user.entity";
import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

@Entity('activities')
@Index('idx_activities_organization_id', ['organizationId'])
@Index('idx_activities_organization_id_trackable_id_trackable_type', ['organizationId', 'trackableId', 'trackableType'])
export class Activity extends BaseEntity {
    @Column({ name: 'organization_id' })
    organizationId: number;

    @Column({ name: 'trackable_id' })
    trackableId: number;

    @Column({ name: 'trackable_type' })
    trackableType: string

    @Column()
    action: string;

    @Column({ type: 'jsonb' })
    parameters: Record<string, any>;

    @Column({ nullable: true })
    source: string;

    @Column({ nullable: true })
    campaign: string;

    @Column({ name: 'owner_id' })
    ownerId: number;

    @Column({ name: 'recipient_id', nullable: true })
    recipientId: number;

    @Column({ name: 'recipient_type', nullable: true })
    recipientType: string;

    @ManyToOne(() => Organization)
    @JoinColumn({ name: 'organization_id' })
    organization: Organization;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'owner_id' })
    owner: User;
}