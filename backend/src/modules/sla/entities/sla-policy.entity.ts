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
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Minutes allowed until the first response is due. */
  @Column({ name: 'first_response_minutes', type: 'int', default: 60 })
  firstResponseMinutes: number;

  /** When true, the SLA clock only runs inside working hours. */
  @Column({ name: 'business_hours_only', default: true })
  businessHoursOnly: boolean;

  @Column({ type: 'varchar', length: 64, default: 'UTC' })
  timezone: string;

  @Column({
    name: 'working_hours',
    type: 'jsonb',
    default: () => "'{}'",
  })
  workingHours: WorkingHours;

  /** Dates (YYYY-MM-DD) on which the SLA clock does not run. */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  holidays: string[];

  /** Optional filter: apply only to leads from these sources. Empty = all. */
  @Column({ name: 'applies_to_sources', type: 'jsonb', default: () => "'[]'" })
  appliesToSources: string[];

  /** Optional filter: apply only to leads with these temperatures. Empty = all. */
  @Column({
    name: 'applies_to_temperatures',
    type: 'jsonb',
    default: () => "'[]'",
  })
  appliesToTemperatures: string[];

  /** Lower number = higher priority when several policies match. */
  @Column({ type: 'int', default: 100 })
  priority: number;

  @Column({ name: 'escalation_user_id', type: 'int', nullable: true })
  escalationUserId: number | null;

  @Column({ name: 'is_default', default: false })
  isDefault: boolean;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
