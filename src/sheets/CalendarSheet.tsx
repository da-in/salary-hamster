import type { CSSProperties } from 'react';
import {
  monthKey,
  type AppSettings,
} from '../earnings/index.ts';
import './CalendarSheet.css';

type CalendarSheetProps = {
  settings: AppSettings;
  now: Date;
  onChange: (next: AppSettings) => void;
  onClose: () => void;
};

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function daysInMonth(month: string): number {
  const [yearRaw, monthRaw] = month.split('-');
  return new Date(Number(yearRaw), Number(monthRaw), 0).getDate();
}

function firstWeekday(month: string): number {
  const [yearRaw, monthRaw] = month.split('-');
  return new Date(Number(yearRaw), Number(monthRaw) - 1, 1).getDay();
}

export function CalendarSheet({ settings, now, onChange, onClose }: CalendarSheetProps) {
  const last = daysInMonth(settings.month);
  const offset = firstWeekday(settings.month);
  const todayKey = monthKey(now);
  const todayDate = now.getDate();
  const selected = new Set(settings.selectedDays);
  const cells = Array.from({ length: offset + last }, (_, index) => {
    if (index < offset) return null;
    return index - offset + 1;
  });
  const rows = Math.ceil(cells.length / 7);

  function toggle(day: number) {
    const next = selected.has(day)
      ? settings.selectedDays.filter((value) => value !== day)
      : [...settings.selectedDays, day].sort((a, b) => a - b);
    onChange({ ...settings, selectedDays: next });
  }

  const [, monthRaw] = settings.month.split('-');

  return (
    <div className="cal-root">
      <button type="button" className="cal-backdrop" aria-label="닫기" onClick={onClose} />
      <div className="cal-stage">
        <article
          className="cal-board"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cal-title"
        >
          <header className="cal-window-titlebar">
            <span>WORK_CALENDAR.EXE</span>
            <button type="button" className="cal-close" onClick={onClose}>
              ×
            </button>
          </header>
          <div className="cal-content">
            <header className="cal-head">
              <h2 id="cal-title" className="cal-title">
                {Number(monthRaw)}월 근무일
              </h2>
            </header>
            <div className="cal-weekdays">
              {WEEKDAYS.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div className="cal-grid" style={{ '--cal-rows': rows } as CSSProperties}>
              {cells.map((day, index) => {
                if (day == null) {
                  return <span key={`empty-${index}`} className="cal-empty" />;
                }
                const on = selected.has(day);
                const isToday = settings.month === todayKey && day === todayDate;
                return (
                  <button
                    key={day}
                    type="button"
                    className={`cal-day${on ? ' is-on' : ''}${isToday ? ' is-today' : ''}`}
                    onClick={() => toggle(day)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <div className="cal-legend" aria-label="근무일 안내">
              <span className="cal-legend-item">
                <span className="cal-legend-swatch is-on" aria-hidden="true" />
                근무
              </span>
              <span className="cal-legend-item">
                <span className="cal-legend-swatch" aria-hidden="true" />
                휴무
              </span>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
