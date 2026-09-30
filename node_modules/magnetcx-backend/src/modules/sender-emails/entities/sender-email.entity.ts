import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { SenderDomain } from '../../sender-domains/entities/sender-domain.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Status } from '../enums/status.enum';

@Entity('sender_emails')
@Index('idx_sender_emails_organization_id', ['organizationId'])
@Index('idx_sender_emails_domain_id', ['domainId'])
@Unique('uq_sender_emails_organization_id_domain_id_email', ['organizationId', 'domainId', 'email'])
export class SenderEmail extends BaseEntity {
    @Column({ name: 'organization_id' })
    organizationId: number;

    @Column({ name: 'domain_id' })
    domainId: number;

    @Column()
    email: string;

    @Column()
    name: string;

    @Column({ default: Status.VERIFICATION_PENDING })
    status: string;

    @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'organization_id' })
    organization: Organization;

    @ManyToOne(() => SenderDomain, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'domain_id' })
    domain: SenderDomain;
}