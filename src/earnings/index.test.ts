import { describe, expect, it } from 'vitest';
import {
  clockState,
  defaultSettings,
  ensureCurrentMonth,
  formatRemainingDuration,
  formatWon,
  hoursBetween,
  minutesUntilNextCommute,
  minutesUntilWorkEnd,
  roundWon2,
  nextCommuteProgress,
  nextWorkdayCaption,
  progressCaption,
  panelLabel,
  stateCopy,
  todayEarned,
  workdayProgress,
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
    expect(formatWon(1234.5, 'integer')).toBe('1,234');
  });

  it('returns panel label for each clock state', () => {
    expect(panelLabel('dayOff')).toBe('오늘');
    expect(panelLabel('beforeWork')).toBe('출근 준비 중');
    expect(panelLabel('working')).toBe('돈 버는 중');
    expect(panelLabel('afterWork')).toBe('오늘 근무 끝!');
  });

  it('keeps stateCopy for idle workday states only', () => {
    expect(stateCopy('beforeWork')).toBe('출근 준비 중');
    expect(stateCopy('afterWork')).toBe('오늘 근무 끝!');
    expect(stateCopy('dayOff')).toBeNull();
    expect(stateCopy('working')).toBeNull();
  });
});

describe('nextWorkdayCaption', () => {
  const settings = augustSettings();

  it('finds the next selected weekday in the same month', () => {
    expect(nextWorkdayCaption(at(2026, 8, 22, 10, 0), settings)).toBe(
      '다음 근무일 · 8/24 (월)',
    );
  });

  it('rolls into the next month after the last workday', () => {
    expect(nextWorkdayCaption(at(2026, 8, 31, 10, 0), settings)).toBe(
      '다음 근무일 · 9/1 (화)',
    );
  });
});

describe('formatRemainingDuration', () => {
  it('always shows hours and minutes', () => {
    expect(formatRemainingDuration(0)).toBe('0시간 0분');
    expect(formatRemainingDuration(45)).toBe('0시간 45분');
    expect(formatRemainingDuration(90)).toBe('1시간 30분');
  });
});

describe('minutesUntilWorkEnd', () => {
  const settings = augustSettings();

  it('counts down to the end of today', () => {
    expect(minutesUntilWorkEnd(at(2026, 8, 19, 13, 30), settings)).toBe(270);
    expect(minutesUntilWorkEnd(at(2026, 8, 19, 18, 0), settings)).toBe(0);
  });
});

describe('minutesUntilNextCommute', () => {
  const settings = augustSettings();

  it('counts down to the next work start', () => {
    expect(minutesUntilNextCommute(at(2026, 8, 19, 8, 0), settings)).toBe(60);
    expect(minutesUntilNextCommute(at(2026, 8, 22, 12, 0), settings)).toBeGreaterThan(
      60,
    );
  });
});

describe('nextCommuteProgress', () => {
  const settings = augustSettings();

  it('fills as the next commute gets closer on a work morning', () => {
    const progress = nextCommuteProgress(at(2026, 8, 19, 8, 0), settings);
    expect(progress).toBeGreaterThan(0.8);
    expect(progress).toBeLessThan(1);
  });

  it('stays at 0 while working', () => {
    expect(nextCommuteProgress(at(2026, 8, 19, 12, 0), settings)).toBe(0);
  });

  it('advances after work toward the next commute', () => {
    const progress = nextCommuteProgress(at(2026, 8, 19, 20, 0), settings);
    expect(progress).toBeGreaterThan(0);
    expect(progress).toBeLessThan(1);
  });

  it('advances on a day off', () => {
    const progress = nextCommuteProgress(at(2026, 8, 22, 12, 0), settings);
    expect(progress).toBeGreaterThan(0);
    expect(progress).toBeLessThan(1);
  });
});

describe('workdayProgress', () => {
  const settings = augustSettings();

  it('tracks elapsed fraction during work hours', () => {
    expect(workdayProgress(at(2026, 8, 19, 8, 0), settings)).toBe(0);
    expect(workdayProgress(at(2026, 8, 19, 13, 30), settings)).toBe(0.5);
    expect(workdayProgress(at(2026, 8, 19, 18, 0), settings)).toBe(1);
  });

  it('is 0 on a day off', () => {
    expect(workdayProgress(at(2026, 8, 22, 10, 0), settings)).toBe(0);
  });
});

describe('progressCaption', () => {
  const settings = augustSettings();

  it('describes workday progress', () => {
    expect(progressCaption(at(2026, 8, 19, 8, 0), settings, 'beforeWork')).toBe(
      '1시간 후 출근 · 09:00–18:00',
    );
    expect(progressCaption(at(2026, 8, 19, 13, 30), settings, 'working')).toBe(
      '50% · 퇴근까지 4시간 30분',
    );
    expect(progressCaption(at(2026, 8, 19, 18, 0), settings, 'afterWork')).toBe(
      '100% · 18:00 퇴근 완료',
    );
  });

  it('shows monthly schedule on a day off', () => {
    expect(progressCaption(at(2026, 8, 22, 10, 0), settings, 'dayOff')).toBe(
      '이번 달 21일 근무',
    );
  });
});
