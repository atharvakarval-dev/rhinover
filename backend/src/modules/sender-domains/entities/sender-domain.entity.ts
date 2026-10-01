import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { Status } from '../enums/status.enum';
import { ServiceProvider } from '../enums/service-provider.enum';
import { DnsRecord } from './dns-record.entity';

@Entity('sender_domains')
@Index('idx_sender_domains_organization_id', ['organizationId'])
@Unique('uq_sender_domains_organization_id_service_provider_domain', [
  'organizationId',
  'serviceProvider',
  'domain',
])
export class SenderDomain extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column()
  domain: string;

  @Column({ default: Status.VERIFICATION_PENDING })
  status: string;

  @Column({ name: 'service_provider', default: ServiceProvider.AWS })
  serviceProvider: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @OneToMany(() => DnsRecord, (dnsRecord) => dnsRecord.domain, {
    cascade: true,
  })
  dnsRecords: DnsRecord[];
}
