// import { utcToZonedTime, format } from 'date-fns-tz';
// import { parseISO } from 'date-fns';

import {
  format,
  isToday,
  isWeekend,
  addDays,
  addWeeks,
  addMonths,
  addBusinessDays,
  differenceInHours,
  endOfDay,
  set,
} from 'date-fns';

import { DATE_TIME_FORMAT } from "@/constants/utils";

export const formatDateAndTime = (
  value: Date | string, dateFormat: DATE_TIME_FORMAT = DATE_TIME_FORMAT.date
) => {
    return format(new Date(value), dateFormat);
}

export const buildUtcDate = (dateObj: string) => {
  const dateOnly = format(dateObj, "yyyy-MM-dd");
  return new Date(`${dateOnly}T00:00:00.000Z`);
}

export const generateTimeSlots = (date = new Date(), interval = 15) => {
  const slots = [];
  let remainingHours = 0;
  const targetDate = date instanceof Date && !isNaN(date.getTime()) ? date : new Date(date);
  const validDate = !isNaN(targetDate.getTime()) ? targetDate : new Date();

  if (isToday(validDate)) {
    remainingHours = Math.max(0, 24 - differenceInHours(endOfDay(validDate), new Date()));
  }

  for (let hour = remainingHours; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += interval) {
      const value = `${hour.toString().padStart(2, "0")}:${minute
        .toString()
        .padStart(2, "0")}`;

      const period = hour < 12 ? "AM" : "PM";
      const hour12 = hour % 12 === 0 ? 12 : hour % 12;

      const label = `${hour12}:${minute
        .toString()
        .padStart(2, "0")} ${period}`;

      slots.push({ value, label });
    }
  }

  return slots;
}

const getNextBusinessDay = (date: Date) => {
  let next = date;

  while (isWeekend(next)) {
    next = addDays(next, 1);
  }

  return next;
}

export function generateDateOptions(baseDate = new Date()) {
  const today = baseDate;

  const options = [
    {
      label: "Today",
      value: today,
    },
    {
      label: "Tomorrow",
      value: addDays(today, 1),
    },
  ];

  // Business days
  [2, 3].forEach((days) => {
    const date = addBusinessDays(today, days);

    options.push({
      label: `In ${days} business days (${format(date, "EEEE")})`,
      value: date,
    });
  });

  // Weeks
  [1, 2].forEach((weeks) => {
    const date = addWeeks(today, weeks);

    options.push({
      label: `In ${weeks} week${weeks > 1 ? "s" : ""} (${format(
        date,
        "d MMM"
      )})`,
      value: date,
    });
  });

   // Months (NEW)
  [1, 3, 6].forEach((months) => {
    const rawDate = addMonths(today, months);
    const date = getNextBusinessDay(rawDate);

    options.push({
      label: `In ${months} month${months > 1 ? "s" : ""} (${format(
        date,
        "d MMM"
      )})`,
      value: date,
    });
  });

  return options;
}

export const combineDateAndTime = (dateValue: Date, timeValue: string) => {

  const [h, m] = timeValue.split(":").map(Number);

  return set(dateValue, {
    hours: h,
    minutes: m,
    seconds: 0,
  });
}
