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

@Entity('crm_twilio_settings')
export class TwilioSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', unique: true })
  organizationId: number;

  @Column({ name: 'account_sid', type: 'varchar', length: 64, nullable: true })
  accountSid: string | null;

  @Column({ name: 'auth_token', type: 'varchar', length: 255, nullable: true })
  authToken: string | null;

  @Column({ name: 'api_key', type: 'varchar', length: 64, nullable: true })
  apiKey: string | null;

  @Column({ name: 'api_secret', type: 'varchar', length: 255, nullable: true })
  apiSecret: string | null;

  @Column({ name: 'twiml_app_sid', type: 'varchar', length: 64, nullable: true })
  twimlAppSid: string | null;

  @Column({ name: 'default_caller_id', type: 'varchar', length: 32, nullable: true })
  defaultCallerId: string | null;

  @Column({ name: 'record_calls', default: true })
  recordCalls: boolean;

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
