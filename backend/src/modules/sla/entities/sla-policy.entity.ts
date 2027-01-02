import { Expose } from 'class-transformer';
import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export interface WorkingDay {
  enabled: boolean;
  start: string; // HH:mm
  end: string; // HH:mm
}

export type WorkingHours = Record<
  'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun',
  WorkingDay
>;

export const DEFAULT_WORKING_HOURS: WorkingHours = {
  mon: { enabled: true, start: '09:00', end: '18:00' },
  tue: { enabled: true, start: '09:00', end: '18:00' },
  wed: { enabled: true, start: '09:00', end: '18:00' },
  thu: { enabled: true, start: '09:00', end: '18:00' },
  fri: { enabled: true, start: '09:00', end: '18:00' },
  sat: { enabled: false, start: '09:00', end: '13:00' },
  sun: { enabled: false, start: '09:00', end: '13:00' },
};

@Entity('sla_policies')
@Index('idx_sla_policies_org_id', ['organizationId'])
@Index('idx_sla_policies_org_active', ['organizationId', 'isActive'])
export class SlaPolicy extends BaseEntity {
  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ length: 255 })
  name: string;

  @Expose()
  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Minutes allowed until the first response is due. */
  @Expose()
  @Column({ name: 'first_response_minutes', type: 'int', default: 60 })
  firstResponseMinutes: number;

  /** When true, the SLA clock only runs inside working hours. */
  @Expose()
  @Column({ name: 'business_hours_only', default: true })
  businessHoursOnly: boolean;

  @Expose()
  @Column({ type: 'varchar', length: 64, default: 'UTC' })
  timezone: string;

  @Expose()
  @Column({
    name: 'working_hours',
    type: 'jsonb',
    default: () => "'{}'",
  })
  workingHours: WorkingHours;

  /** Dates (YYYY-MM-DD) on which the SLA clock does not run. */
  @Expose()
  @Column({ type: 'jsonb', default: () => "'[]'" })
  holidays: string[];

  /** Optional filter: apply only to leads from these sources. Empty = all. */
  @Expose()
  @Column({ name: 'applies_to_sources', type: 'jsonb', default: () => "'[]'" })
  appliesToSources: string[];

  /** Optional filter: apply only to leads with these temperatures. Empty = all. */
  @Expose()
  @Column({
    name: 'applies_to_temperatures',
    type: 'jsonb',
    default: () => "'[]'",
  })
  appliesToTemperatures: string[];

  /** Lower number = higher priority when several policies match. */
  @Expose()
  @Column({ type: 'int', default: 100 })
  priority: number;

  @Expose()
  @Column({ name: 'escalation_user_id', type: 'int', nullable: true })
  escalationUserId: number | null;

  @Expose()
  @Column({ name: 'is_default', default: false })
  isDefault: boolean;

  @Expose()
  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
