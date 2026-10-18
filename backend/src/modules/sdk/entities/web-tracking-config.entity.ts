import { Entity, Column, Index, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('web_tracking_configs')
@Index('idx_web_tracking_configs_org', ['organizationId'], { unique: true })
export class WebTrackingConfig extends BaseEntity {
  @Column({ name: 'organization_id', unique: true })
  organizationId: number;

  @Column({ name: 'is_enabled', default: true })
  isEnabled: boolean;

  @Column({ name: 'allowed_origins', type: 'jsonb', default: () => "'[]'" })
  allowedOrigins: string[];

  @Column({ name: 'retention_days', type: 'int', default: 90 })
  retentionDays: number;

  @Column({ name: 'rate_limit_per_minute', type: 'int', default: 600 })
  rateLimitPerMinute: number;

  @Column({ name: 'honor_dnt', default: true })
  honorDnt: boolean;

  @OneToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
