import { describe, expect, it } from 'vitest';
import {
  clockState,
  defaultSettings,
  ensureCurrentMonth,
  formatWon,
  hoursBetween,
  roundWon2,
  stateCopy,
  todayEarned,
  weekdayDatesOfMonth,
} from './index.ts';
import type { AppSettings } from './index.ts';

function at(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0,
): Date {
  return new Date(year, month - 1, day, hour, minute, second, 0);
}

function augustSettings(overrides: Partial<AppSettings> = {}): AppSettings {
  const now = at(2026, 8, 19, 10, 0);
  return {
    ...defaultSettings(now),
    ...overrides,
  };
}

describe('weekdayDatesOfMonth', () => {
  it('selects Monday–Friday in August 2026', () => {
    const days = weekdayDatesOfMonth(2026, 8);
    expect(days).toHaveLength(21);
    expect(days).toContain(19);
    expect(days).not.toContain(1);
    expect(days).not.toContain(22);
    expect(days).toContain(31);
  });
});

describe('todayEarned', () => {
  const days = weekdayDatesOfMonth(2026, 8);
  const settings = augustSettings();

  it('is 0 before work', () => {
    expect(todayEarned(at(2026, 8, 19, 8, 59), settings)).toBe(0);
  });

  it('accrues from 09:00 on a selected weekday', () => {
    const earned = todayEarned(at(2026, 8, 19, 10, 0), settings);
    expect(earned).toBe(roundWon2(1_000_000 / days.length / 9 * 1));
  });

  it('caps at a full day after 18:00', () => {
    const earned = todayEarned(at(2026, 8, 19, 20, 0), settings);
    expect(earned).toBe(roundWon2(1_000_000 / days.length));
  });

  it('is 0 on Saturday', () => {
    expect(todayEarned(at(2026, 8, 22, 10, 0), settings)).toBe(0);
  });

  it('is 0 when today is turned off', () => {
    const offToday = augustSettings({
      selectedDays: days.filter((day) => day !== 19),
    });
    expect(todayEarned(at(2026, 8, 19, 12, 0), offToday)).toBe(0);
  });

  it('recomputes from the start of today when salary changes', () => {
    const raised = augustSettings({ salary: 2_000_000 });
    const noon = at(2026, 8, 19, 12, 0);
    expect(todayEarned(noon, raised)).toBe(
      roundWon2(2_000_000 / days.length / 9 * 3),
    );
  });

  it('raises the hourly rate when fewer days are selected', () => {
    const fewer = augustSettings({ selectedDays: [19] });
    const earned = todayEarned(at(2026, 8, 19, 10, 0), fewer);
    expect(earned).toBe(roundWon2(1_000_000 / 1 / 9 * 1));
  });

  it('resets after midnight', () => {
    expect(todayEarned(at(2026, 8, 20, 0, 30), settings)).toBe(0);
  });
});

describe('clockState', () => {
  const settings = augustSettings();

  it('is beforeWork, working, afterWork on a weekday', () => {
    expect(clockState(at(2026, 8, 19, 8, 0), settings)).toBe('beforeWork');
    expect(clockState(at(2026, 8, 19, 9, 0), settings)).toBe('working');
    expect(clockState(at(2026, 8, 19, 18, 0), settings)).toBe('afterWork');
  });

  it('is dayOff on weekend and when today is off', () => {
    expect(clockState(at(2026, 8, 22, 10, 0), settings)).toBe('dayOff');
    const offToday = augustSettings({
      selectedDays: weekdayDatesOfMonth(2026, 8).filter((day) => day !== 19),
    });
    expect(clockState(at(2026, 8, 19, 10, 0), offToday)).toBe('dayOff');
  });
});

describe('ensureCurrentMonth', () => {
  it('refills weekdays when the month changes', () => {
    const august = augustSettings();
    const next = ensureCurrentMonth(august, at(2026, 9, 1, 0, 0));
    expect(next.month).toBe('2026-09');
    expect(next.selectedDays).toEqual(weekdayDatesOfMonth(2026, 9));
    expect(next.salary).toBe(august.salary);
  });
});

describe('helpers', () => {
  it('counts 9 hours between 09:00 and 18:00', () => {
    expect(hoursBetween('09:00', '18:00')).toBe(9);
  });

  it('formats won with two decimals', () => {
    expect(formatWon(1234.5)).toBe('1,234.50');
  });

  it('formats won as an integer', () => {
    expect(formatWon(1234.5, 'integer')).toBe('1,234 won');
  });

  it('returns copy for idle states only', () => {
    expect(stateCopy('beforeWork')).toBe('아직 출근 전');
    expect(stateCopy('afterWork')).toBe('오늘 이만큼');
    expect(stateCopy('dayOff')).toBe('오늘은 쉬는 날');
    expect(stateCopy('working')).toBeNull();
  });
});
