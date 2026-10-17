import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('crm_exotel_settings')
export class ExotelSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', unique: true })
  organizationId: number;

  @Column({ name: 'account_sid', type: 'varchar', length: 64, nullable: true })
  accountSid: string | null;

  @Column({ name: 'api_key', type: 'varchar', length: 64, nullable: true })
  apiKey: string | null;

  @Column({ name: 'api_token', type: 'varchar', length: 255, nullable: true })
  apiToken: string | null;

  @Column({
    name: 'subdomain',
    type: 'varchar',
    length: 128,
    default: 'api.exotel.com',
  })
  subdomain: string;

  /** Virtual Exophone number displayed to recipient */
  @Column({ name: 'caller_id', type: 'varchar', length: 32, nullable: true })
  callerId: string | null;

  @Column({ name: 'record_calls', default: true })
  recordCalls: boolean;

  @Column({
    name: 'webhook_verify_token',
    type: 'varchar',
    length: 128,
    nullable: true,
  })
  webhookVerifyToken: string | null;

  @Column({ default: false })
  enabled: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
