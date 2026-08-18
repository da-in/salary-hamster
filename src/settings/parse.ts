import type { AppSettings } from '../earnings/index.ts';

function isHHmm(value: unknown): value is string {
  return typeof value === 'string' && /^\d{2}:\d{2}$/.test(value);
}

export function parseSettings(raw: unknown): AppSettings | null {
  if (raw == null || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.salary !== 'number' || !Number.isFinite(value.salary) || value.salary < 0) {
    return null;
  }
  if (!isHHmm(value.start) || !isHHmm(value.end)) return null;
  if (typeof value.month !== 'string' || !/^\d{4}-\d{2}$/.test(value.month)) return null;
  if (!Array.isArray(value.selectedDays)) return null;
  const selectedDays = value.selectedDays.filter(
    (day): day is number => typeof day === 'number' && Number.isInteger(day) && day >= 1 && day <= 31,
  );
  return {
    salary: value.salary,
    start: value.start,
    end: value.end,
    month: value.month,
    selectedDays,
  };
}
