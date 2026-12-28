"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Timer } from "lucide-react";

interface SlaBadgeProps {
  status?: "PENDING" | "MET" | "BREACHED" | "NOT_APPLICABLE" | null;
  dueAt?: string | null;
  firstResponseAt?: string | null;
  createdAt?: string | null;
  compact?: boolean;
}

const clockListeners = new Set<(time: number) => void>();
let clockInterval: ReturnType<typeof setInterval> | undefined;

function subscribeToSlaClock(listener: (time: number) => void) {
  clockListeners.add(listener);
  if (!clockInterval) {
    clockInterval = setInterval(() => {
      const time = Date.now();
      clockListeners.forEach((notify) => notify(time));
    }, 30000);
  }
  return () => {
    clockListeners.delete(listener);
    if (!clockListeners.size && clockInterval) {
      clearInterval(clockInterval);
      clockInterval = undefined;
    }
  };
}

function formatDuration(ms: number) {
  const totalMin = Math.max(0, Math.round(ms / 60000));
  const d = Math.floor(totalMin / 1440);
  const h = Math.floor((totalMin % 1440) / 60);
  const m = totalMin % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export const SlaBadge: React.FC<SlaBadgeProps> = ({
  status,
  dueAt,
  firstResponseAt,
  createdAt,
  compact = false,
}) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!dueAt || (status !== "PENDING" &&
      !(status === "BREACHED" && !firstResponseAt && !compact))) return;
    setNow(Date.now());
    return subscribeToSlaClock(setNow);
  }, [status, dueAt, firstResponseAt, compact]);

  if (!status || status === "NOT_APPLICABLE") return null;

  const base =
    "inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-[2px] border whitespace-nowrap";

  if (status === "MET") {
    const took =
      firstResponseAt && createdAt
        ? formatDuration(
            new Date(firstResponseAt).getTime() - new Date(createdAt).getTime(),
          )
        : null;
    return (
      <span className={`${base} bg-emerald-50 text-emerald-700 border-emerald-200`}>
        <CheckCircle2 className="w-3 h-3" />
        {compact ? "SLA met" : `SLA met${took ? ` · responded in ${took}` : ""}`}
      </span>
    );
  }

  if (status === "BREACHED") {
    const late =
      dueAt && !compact
        ? formatDuration(
            (firstResponseAt ? new Date(firstResponseAt).getTime() : now) -
              new Date(dueAt).getTime(),
          )
        : null;
    return (
      <span className={`${base} bg-red-50 text-red-700 border-red-200`}>
        <AlertTriangle className="w-3 h-3" />
        {compact ? "SLA breached" : `SLA breached${late ? ` · ${late} overdue` : ""}`}
      </span>
    );
  }

  const remaining = dueAt ? new Date(dueAt).getTime() - now : null;
  const urgent = remaining !== null && remaining < 15 * 60000;
  return (
    <span
      className={`${base} ${
        urgent
          ? "bg-amber-50 text-amber-800 border-amber-300"
          : "bg-blue-50 text-blue-700 border-blue-200"
      }`}
    >
      <Timer className="w-3 h-3" />
      {remaining === null
        ? "SLA pending"
        : remaining <= 0
          ? "Response overdue"
          : `Respond within ${formatDuration(remaining)}`}
    </span>
  );
};

export default SlaBadge;
