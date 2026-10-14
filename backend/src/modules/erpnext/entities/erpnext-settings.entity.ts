import {
  Entity,
  Column,
  Index,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Organization } from '../../organizations/entities/organization.entity';

export type ErpnextConnectionStatus = 'CONNECTED' | 'DISCONNECTED' | 'ERROR';

@Entity('crm_erpnext_settings')
@Index('idx_erpnext_settings_org_id', ['organizationId'])
export class ErpnextSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', unique: true })
  organizationId: number;

  @Column({ default: false })
  enabled: boolean;

  @Column({ name: 'erpnext_site_url', type: 'varchar', length: 255, nullable: true })
  erpnextSiteUrl: string | null;

  @Column({ name: 'api_key', type: 'varchar', length: 128, nullable: true })
  apiKey: string | null;

  @Column({ name: 'api_secret', type: 'varchar', length: 255, nullable: true })
  apiSecret: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  company: string | null;

  @Column({ name: 'customer_group', type: 'varchar', length: 100, default: 'Commercial' })
  customerGroup: string;

  @Column({ name: 'default_price_list', type: 'varchar', length: 100, default: 'Standard Selling' })
  defaultPriceList: string;

  @Column({ name: 'sync_products', default: false })
  syncProducts: boolean;

  @Column({ name: 'auto_create_customer_on_won', default: true })
  autoCreateCustomerOnWon: boolean;

  @Column({ name: 'webhook_secret', type: 'varchar', length: 128, nullable: true })
  webhookSecret: string | null;

  @Column({ name: 'status', type: 'varchar', length: 32, default: 'DISCONNECTED' })
  status: ErpnextConnectionStatus;

  @Column({ name: 'last_sync_at', type: 'timestamptz', nullable: true })
  lastSyncAt: Date | null;

  @Column({ name: 'last_error_message', type: 'text', nullable: true })
  lastErrorMessage: string | null;

  @OneToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
