import { useEffect, useState } from 'react';
import {
  clockState,
  defaultSettings,
  ensureCurrentMonth,
  formatWon,
  stateCopy,
  todayEarned,
  type AppSettings,
  type EarnedFormat,
} from './earnings/index.ts';
import { loadSettings, saveSettings } from './sdk/storage.ts';
import { CalendarSheet } from './sheets/CalendarSheet.tsx';
import { ContractSheet } from './sheets/ContractSheet.tsx';
import { Stage } from './stage/Stage.tsx';
import './App.css';

type Sheet = 'calendar' | 'contract' | null;

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [settings, setSettings] = useState<AppSettings>(() => defaultSettings(new Date()));
  const [sheet, setSheet] = useState<Sheet>(null);
  const [earnedFormat, setEarnedFormat] = useState<EarnedFormat>('decimal');

  useEffect(() => {
    void loadSettings(new Date()).then(setSettings);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 50);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const next = ensureCurrentMonth(settings, now);
    if (next.month === settings.month) return;
    setSettings(next);
    void saveSettings(next);
  }, [now, settings]);

  const resolved = ensureCurrentMonth(settings, now);
  const earned = todayEarned(now, resolved);
  const state = clockState(now, resolved);
  const copy = stateCopy(state);

  function commit(next: AppSettings) {
    setSettings(next);
    void saveSettings(next);
  }

  return (
    <div className="app">
      <header className="app-brand">
        <h1 className="app-name">햄사원의 월급 카운터</h1>
      </header>
      <div className="hero">
        <p
          className={state === 'working' ? 'earned-label is-live' : 'earned-label'}
          aria-label={
            state === 'working' ? '오늘 번 돈, 실시간' : '오늘 번 돈'
          }
        >
          <span className="earned-live" aria-hidden="true" />
          오늘 번 돈
        </p>
        <button
          type="button"
          className="earned"
          aria-live="polite"
          aria-label={
            earnedFormat === 'decimal'
              ? '소수점 없이 보기'
              : '소수점 두 자리로 보기'
          }
          onClick={() =>
            setEarnedFormat((current) =>
              current === 'decimal' ? 'integer' : 'decimal',
            )
          }
        >
          <span className="earned-amount">
            <span className="earned-value">{formatWon(earned, earnedFormat)}</span>
            <span className="earned-unit">원</span>
          </span>
          <span className="earned-dots" aria-hidden="true">
            <span className={earnedFormat === 'decimal' ? 'is-on' : undefined} />
            <span className={earnedFormat === 'integer' ? 'is-on' : undefined} />
          </span>
        </button>
        {copy ? <p className="status">{copy}</p> : <p className="status status-empty">&nbsp;</p>}
      </div>
      <Stage
        now={now}
        working={state === 'working'}
        onOpenCalendar={() => setSheet('calendar')}
        onOpenContract={() => setSheet('contract')}
      />
      {sheet === 'calendar' ? (
        <CalendarSheet
          settings={resolved}
          now={now}
          onChange={commit}
          onClose={() => setSheet(null)}
        />
      ) : null}
      {sheet === 'contract' ? (
        <ContractSheet
          settings={resolved}
          onChange={commit}
          onClose={() => setSheet(null)}
        />
      ) : null}
    </div>
  );
}
