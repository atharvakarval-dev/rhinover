import {
  Entity,
  Column,
  Index,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Organization } from '../../organizations/entities/organization.entity';

export type SyncDirection = 'OUTBOUND' | 'INBOUND';
export type SyncEntityType = 'CUSTOMER' | 'ITEM' | 'QUOTATION' | 'SALES_INVOICE';
export type SyncStatus = 'SUCCESS' | 'FAILED' | 'PENDING';

@Entity('crm_erpnext_sync_logs')
@Index('idx_erpnext_sync_logs_org_id', ['organizationId'])
@Index('idx_erpnext_sync_logs_created_at', ['createdAt'])
export class ErpnextSyncLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ type: 'varchar', length: 20 })
  direction: SyncDirection;

  @Column({ name: 'entity_type', type: 'varchar', length: 32 })
  entityType: SyncEntityType;

  @Column({ name: 'record_id', type: 'int', nullable: true })
  recordId: number | null;

  @Column({ name: 'remote_docname', type: 'varchar', length: 255, nullable: true })
  remoteDocname: string | null;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: SyncStatus;

  @Column({ type: 'jsonb', nullable: true })
  payload: Record<string, any> | null;

  @Column({ type: 'jsonb', nullable: true })
  response: Record<string, any> | null;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
