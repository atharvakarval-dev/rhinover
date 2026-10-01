import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { SenderDomain } from './sender-domain.entity';

@Entity('dns_records')
@Index('idx_dns_records_domain_id', ['domainId'])
export class DnsRecord extends BaseEntity {
  @Column({ name: 'domain_id' })
  domainId: number;

  @Column()
  type: string;

  @Column()
  name: string;

  @Column({ type: 'text' })
  value: string;

  @ManyToOne(() => SenderDomain, (senderDomain) => senderDomain.dnsRecords, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'domain_id' })
  domain: SenderDomain;
}
