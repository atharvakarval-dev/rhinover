import { WorkingHours } from '../entities/sla-policy.entity';

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

interface LocalParts {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  weekday: number; // 0 = Sunday
}

function safeTimezone(tz: string): string {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return tz;
  } catch {
    return 'UTC';
  }
}

function localParts(date: Date, tz: string): LocalParts {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    weekday: 'short',
  });
  const map: Record<string, string> = {};
  for (const p of fmt.formatToParts(date)) map[p.type] = p.value;
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour) % 24,
    minute: Number(map.minute),
    weekday: weekdays.indexOf(map.weekday),
  };
}

/** Converts a wall-clock time in `tz` to a UTC Date. */
function zonedToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  tz: string,
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  const p = localParts(new Date(guess), tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  let result = guess - (asUtc - guess);
  // Second pass handles DST boundaries.
  const p2 = localParts(new Date(result), tz);
  const asUtc2 = Date.UTC(p2.year, p2.month - 1, p2.day, p2.hour, p2.minute);
  result += guess - asUtc2;
  return new Date(result);
}

function parseHm(value: string): [number, number] {
  const [h, m] = (value || '00:00').split(':').map((n) => Number(n));
  return [Number.isFinite(h) ? h : 0, Number.isFinite(m) ? m : 0];
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export interface SlaClockConfig {
  businessHoursOnly: boolean;
  timezone: string;
  workingHours: WorkingHours;
  holidays: string[];
}

/**
 * Returns the moment a duration of `minutes` expires, starting at `start`.
 * When `businessHoursOnly` is set, only time inside enabled working windows
 * (excluding holidays) counts towards the duration.
 */
export function computeSlaDueDate(
  start: Date,
  minutes: number,
  config: SlaClockConfig,
): Date {
  if (!config.businessHoursOnly) {
    return new Date(start.getTime() + minutes * 60_000);
  }

  const tz = safeTimezone(config.timezone || 'UTC');
  const holidays = new Set(config.holidays || []);
  const hasAnyWorkingDay = DAY_KEYS.some(
    (k) => config.workingHours?.[k]?.enabled,
  );
  if (!hasAnyWorkingDay) {
    return new Date(start.getTime() + minutes * 60_000);
  }

  let remaining = minutes;
  let cursor = start;

  for (let i = 0; i < 400; i++) {
    const lp = localParts(cursor, tz);
    const key = DAY_KEYS[lp.weekday];
    const day = config.workingHours?.[key];
    const dateKey = `${lp.year}-${pad(lp.month)}-${pad(lp.day)}`;

    if (day?.enabled && !holidays.has(dateKey)) {
      const [sh, sm] = parseHm(day.start);
      const [eh, em] = parseHm(day.end);
      const windowStart = zonedToUtc(lp.year, lp.month, lp.day, sh, sm, tz);
      const windowEnd = zonedToUtc(lp.year, lp.month, lp.day, eh, em, tz);
      const effectiveStart = new Date(
        Math.max(cursor.getTime(), windowStart.getTime()),
      );
      if (effectiveStart < windowEnd) {
        const available = (windowEnd.getTime() - effectiveStart.getTime()) / 60_000;
        if (remaining <= available) {
          return new Date(effectiveStart.getTime() + remaining * 60_000);
        }
        remaining -= available;
      }
    }

    // Move to local midnight of the next day.
    const next = new Date(Date.UTC(lp.year, lp.month - 1, lp.day + 1));
    cursor = zonedToUtc(
      next.getUTCFullYear(),
      next.getUTCMonth() + 1,
      next.getUTCDate(),
      0,
      0,
      tz,
    );
  }

  return new Date(start.getTime() + minutes * 60_000);
}
