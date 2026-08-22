import { useEffect, useState } from 'react';
import calendarSheetBackground from './assets/stickers/calendar-shell-front.png';
import contractSheetBackground from './assets/stickers/contract-shell.png';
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

const sheetBackgrounds = [calendarSheetBackground, contractSheetBackground];
let sheetBackgroundPreloadStarted = false;

function preloadSheetBackgrounds() {
  if (sheetBackgroundPreloadStarted) return;
  sheetBackgroundPreloadStarted = true;

  for (const src of sheetBackgrounds) {
    const image = new Image();
    image.decoding = 'async';
    image.src = src;
    void image.decode().catch(() => undefined);
  }
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [settings, setSettings] = useState<AppSettings>(() => defaultSettings(new Date()));
  const [sheet, setSheet] = useState<Sheet>(null);
  const [earnedFormat, setEarnedFormat] = useState<EarnedFormat>('integer');

  useEffect(() => {
    preloadSheetBackgrounds();
  }, []);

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
      <div className="scene">
        <div className="hero">
          <section
            className={state === 'working' ? 'hero-window is-live' : 'hero-window'}
          >
            <header className="hero-titlebar">
              <span
                className="earned-live"
                aria-hidden="true"
              />
              <h1 className="app-name">햄사원의 월급 카운터</h1>
              <div className="hero-caption" aria-hidden="true">
                <span className="hero-caption-btn">_</span>
                <span className="hero-caption-btn">□</span>
                <span className="hero-caption-btn is-close">×</span>
              </div>
            </header>
            <div className="hero-body">
              <p
                className="earned-label"
                aria-label={
                  state === 'working' ? '오늘 번 돈, 실시간' : '오늘 번 돈'
                }
              >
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
                  <span className="earned-value">
                    {formatWon(earned, earnedFormat)}
                  </span>
                  <span className="earned-unit">원</span>
                </span>
              </button>
              <div
                className="earned-radios"
                role="radiogroup"
                aria-label="금액 표시 형식"
              >
                <label className="win-radio">
                  <input
                    type="radio"
                    name="earned-format"
                    checked={earnedFormat === 'integer'}
                    onChange={() => setEarnedFormat('integer')}
                  />
                  정수
                </label>
                <label className="win-radio">
                  <input
                    type="radio"
                    name="earned-format"
                    checked={earnedFormat === 'decimal'}
                    onChange={() => setEarnedFormat('decimal')}
                  />
                  소수점
                </label>
              </div>
              {copy ? (
                <p className="status">{copy}</p>
              ) : (
                <p className="status status-empty">&nbsp;</p>
              )}
            </div>
          </section>
        </div>
        <Stage
          working={state === 'working'}
          onOpenCalendar={() => setSheet('calendar')}
          onOpenContract={() => setSheet('contract')}
        />
      </div>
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
