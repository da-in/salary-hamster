export type ClockState = 'working' | 'beforeWork' | 'afterWork' | 'dayOff';

export type AppSettings = {
  salary: number;
  start: string;
  end: string;
  month: string;
  selectedDays: number[];
};

export const DEFAULT_SALARY = 1_000_000;
export const DEFAULT_START = '09:00';
export const DEFAULT_END = '18:00';

export function monthKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function parseMonthKey(key: string): { year: number; month: number } {
  const [yearRaw, monthRaw] = key.split('-');
  const year = Number(yearRaw);
  const month = Number(monthRaw);
  return {
    year: Number.isFinite(year) ? year : 1970,
    month: Number.isFinite(month) ? month : 1,
  };
}

export function weekdayDatesOfMonth(year: number, month: number): number[] {
  const days: number[] = [];
  const last = new Date(year, month, 0).getDate();
  for (let day = 1; day <= last; day += 1) {
    const weekday = new Date(year, month - 1, day).getDay();
    if (weekday !== 0 && weekday !== 6) days.push(day);
  }
  return days;
}

export function defaultSettings(now: Date): AppSettings {
  const month = monthKey(now);
  const { year, month: monthNumber } = parseMonthKey(month);
  return {
    salary: DEFAULT_SALARY,
    start: DEFAULT_START,
    end: DEFAULT_END,
    month,
    selectedDays: weekdayDatesOfMonth(year, monthNumber),
  };
}

export function ensureCurrentMonth(settings: AppSettings, now: Date): AppSettings {
  const month = monthKey(now);
  if (settings.month === month) return settings;
  const { year, month: monthNumber } = parseMonthKey(month);
  return {
    ...settings,
    month,
    selectedDays: weekdayDatesOfMonth(year, monthNumber),
  };
}

export function minutesFromHHmm(value: string): number {
  const [hourRaw, minuteRaw] = value.split(':');
  const hour = Number(hourRaw);
  const minute = Number(minuteRaw);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return 0;
  return hour * 60 + minute;
}

export function hoursBetween(start: string, end: string): number {
  const diff = minutesFromHHmm(end) - minutesFromHHmm(start);
  return diff > 0 ? diff / 60 : 0;
}

function nowMinutes(now: Date): number {
  return (
    now.getHours() * 60 +
    now.getMinutes() +
    now.getSeconds() / 60 +
    now.getMilliseconds() / 60_000
  );
}

export function elapsedWorkSeconds(now: Date, start: string, end: string): number {
  const startMin = minutesFromHHmm(start);
  const endMin = minutesFromHHmm(end);
  if (endMin <= startMin) return 0;
  const current = nowMinutes(now);
  if (current < startMin) return 0;
  if (current >= endMin) return (endMin - startMin) * 60;
  return (current - startMin) * 60;
}

export function isSelectedWorkday(now: Date, settings: AppSettings): boolean {
  if (monthKey(now) !== settings.month) return false;
  return settings.selectedDays.includes(now.getDate());
}

export function roundWon2(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function todayEarned(now: Date, settings: AppSettings): number {
  if (!isSelectedWorkday(now, settings)) return 0;
  const dayCount = settings.selectedDays.length;
  const hours = hoursBetween(settings.start, settings.end);
  if (dayCount <= 0 || hours <= 0 || settings.salary <= 0) return 0;
  const elapsed = elapsedWorkSeconds(now, settings.start, settings.end);
  return roundWon2((settings.salary / dayCount / hours) * (elapsed / 3600));
}

export function clockState(now: Date, settings: AppSettings): ClockState {
  if (!isSelectedWorkday(now, settings)) return 'dayOff';
  const current = nowMinutes(now);
  const startMin = minutesFromHHmm(settings.start);
  const endMin = minutesFromHHmm(settings.end);
  if (current < startMin) return 'beforeWork';
  if (current >= endMin) return 'afterWork';
  return 'working';
}

export function stateCopy(state: ClockState): string | null {
  if (state === 'beforeWork') return '아직 출근 전';
  if (state === 'afterWork') return '오늘 이만큼';
  if (state === 'dayOff') return '오늘은 쉬는 날';
  return null;
}

export type EarnedFormat = 'decimal' | 'integer';

export function formatWon(
  amount: number,
  format: EarnedFormat = 'decimal',
): string {
  if (format === 'integer') {
    return `${Math.floor(amount).toLocaleString('ko-KR')} won`;
  }
  return amount.toLocaleString('ko-KR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
