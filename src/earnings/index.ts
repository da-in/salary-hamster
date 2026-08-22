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

export function workdayProgress(now: Date, settings: AppSettings): number {
  if (!isSelectedWorkday(now, settings)) return 0;
  const startMin = minutesFromHHmm(settings.start);
  const endMin = minutesFromHHmm(settings.end);
  const total = endMin - startMin;
  if (total <= 0) return 0;
  const current = nowMinutes(now);
  if (current <= startMin) return 0;
  if (current >= endMin) return 1;
  return (current - startMin) / total;
}

function selectedDaysForMonth(settings: AppSettings, key: string): number[] {
  if (key === settings.month) return settings.selectedDays;
  const { year, month } = parseMonthKey(key);
  return weekdayDatesOfMonth(year, month);
}

function dateAtWorkStart(
  year: number,
  month: number,
  day: number,
  start: string,
): Date {
  const hour = minutesFromHHmm(start) / 60;
  const wholeHour = Math.floor(hour);
  const minute = Math.round((hour - wholeHour) * 60);
  return new Date(year, month - 1, day, wholeHour, minute, 0, 0);
}

function dateAtWorkEnd(year: number, month: number, day: number, end: string): Date {
  const hour = minutesFromHHmm(end) / 60;
  const wholeHour = Math.floor(hour);
  const minute = Math.round((hour - wholeHour) * 60);
  return new Date(year, month - 1, day, wholeHour, minute, 0, 0);
}

export function nextWorkStartAt(now: Date, settings: AppSettings): Date | null {
  const cursor = new Date(now);
  for (let i = 0; i < 62; i += 1) {
    const key = monthKey(cursor);
    const day = cursor.getDate();
    if (selectedDaysForMonth(settings, key).includes(day)) {
      const startAt = dateAtWorkStart(
        cursor.getFullYear(),
        cursor.getMonth() + 1,
        day,
        settings.start,
      );
      if (startAt.getTime() > now.getTime()) return startAt;
    }
    cursor.setDate(cursor.getDate() + 1);
    cursor.setHours(0, 0, 0, 0);
  }
  return null;
}

export function lastWorkEndBefore(now: Date, settings: AppSettings): Date {
  const cursor = new Date(now);
  cursor.setDate(cursor.getDate() - 1);
  cursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < 62; i += 1) {
    const key = monthKey(cursor);
    const day = cursor.getDate();
    if (selectedDaysForMonth(settings, key).includes(day)) {
      return dateAtWorkEnd(
        cursor.getFullYear(),
        cursor.getMonth() + 1,
        day,
        settings.end,
      );
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

export function nextCommuteProgress(now: Date, settings: AppSettings): number {
  const nextStart = nextWorkStartAt(now, settings);
  if (!nextStart) return 0;

  const state = clockState(now, settings);
  let periodStart = lastWorkEndBefore(now, settings);

  if (state === 'working' || state === 'afterWork') {
    periodStart = dateAtWorkEnd(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      settings.end,
    );
  }

  const total = nextStart.getTime() - periodStart.getTime();
  if (total <= 0) return 1;
  const elapsed = now.getTime() - periodStart.getTime();
  return Math.min(1, Math.max(0, elapsed / total));
}

export function minutesUntilWorkEnd(now: Date, settings: AppSettings): number {
  if (!isSelectedWorkday(now, settings)) return 0;
  const endMin = minutesFromHHmm(settings.end);
  const current = nowMinutes(now);
  if (current >= endMin) return 0;
  return endMin - current;
}

export function minutesUntilNextCommute(now: Date, settings: AppSettings): number {
  const nextStart = nextWorkStartAt(now, settings);
  if (!nextStart) return 0;
  return Math.max(0, (nextStart.getTime() - now.getTime()) / 60_000);
}

export function formatRemainingDuration(minutes: number): string {
  const total = Math.max(0, Math.ceil(minutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return `${hours}시간 ${mins}분`;
}

function formatRemainingMinutes(minutes: number): string {
  const total = Math.max(0, Math.ceil(minutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours > 0 && mins > 0) return `${hours}시간 ${mins}분`;
  if (hours > 0) return `${hours}시간`;
  return `${mins}분`;
}

export function panelLabel(state: ClockState): string {
  if (state === 'dayOff') return '오늘';
  if (state === 'beforeWork') return '출근 준비 중';
  if (state === 'afterWork') return '오늘 근무 끝!';
  return '돈 버는 중';
}

export function dayOffHeadline(): string {
  return '오늘은 쉬는 날 입니다.';
}

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

function formatWorkdayDate(
  year: number,
  month: number,
  day: number,
): string {
  const weekday = WEEKDAY_LABELS[new Date(year, month - 1, day).getDay()];
  return `${month}/${day} (${weekday})`;
}

export function nextWorkdayCaption(now: Date, settings: AppSettings): string {
  const currentMonth = monthKey(now);
  const today = now.getDate();
  const { year, month: monthNumber } = parseMonthKey(currentMonth);

  if (currentMonth === settings.month) {
    const upcoming = settings.selectedDays.find((day) => day > today);
    if (upcoming !== undefined) {
      return `다음 근무일 · ${formatWorkdayDate(year, monthNumber, upcoming)}`;
    }
  }

  const nextMonthDate = new Date(year, monthNumber, 1);
  const nextMonth = monthKey(nextMonthDate);
  const { year: nextYear, month: nextMonthNumber } = parseMonthKey(nextMonth);
  const nextDays = weekdayDatesOfMonth(nextYear, nextMonthNumber);
  const first = nextDays[0];
  if (first !== undefined) {
    return `다음 근무일 · ${formatWorkdayDate(nextYear, nextMonthNumber, first)}`;
  }

  return '예정된 근무일 없음';
}

export function progressCaption(
  now: Date,
  settings: AppSettings,
  state: ClockState,
): string {
  if (state === 'dayOff') {
    return `이번 달 ${settings.selectedDays.length}일 근무`;
  }

  const startMin = minutesFromHHmm(settings.start);
  const endMin = minutesFromHHmm(settings.end);
  const current = nowMinutes(now);
  const schedule = `${settings.start}–${settings.end}`;

  if (state === 'beforeWork') {
    return `${formatRemainingMinutes(startMin - current)} 후 출근 · ${schedule}`;
  }
  if (state === 'working') {
    const pct = Math.round(workdayProgress(now, settings) * 100);
    return `${pct}% · 퇴근까지 ${formatRemainingMinutes(endMin - current)}`;
  }
  return `100% · ${settings.end} 퇴근 완료`;
}

/** @deprecated Use panelLabel instead */
export function stateCopy(state: ClockState): string | null {
  if (state === 'working' || state === 'dayOff') return null;
  return panelLabel(state);
}

export type EarnedFormat = 'decimal' | 'integer';

export function formatWon(
  amount: number,
  format: EarnedFormat = 'decimal',
): string {
  if (format === 'integer') {
    return Math.floor(amount).toLocaleString('ko-KR');
  }
  return amount.toLocaleString('ko-KR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
