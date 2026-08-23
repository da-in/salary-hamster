import { useEffect, useState } from 'react';
import calendarSheetBackground from './assets/stickers/calendar-shell-front.png';
import contractSheetBackground from './assets/stickers/contract-shell.png';
import { WinProgressBar } from './components/WinProgressBar.tsx';
import {
  clockState,
  dayOffHeadline,
  defaultSettings,
  ensureCurrentMonth,
  formatWon,
  minutesUntilNextCommute,
  minutesUntilWorkEnd,
  nextCommuteProgress,
  panelLabel,
  todayEarned,
  workdayProgress,
  type AppSettings,
} from './earnings/index.ts';
import { setScreenAwake } from './sdk/screen.ts';
import { loadSettings, saveSettings } from './sdk/storage.ts';
import { CalendarSheet } from './sheets/CalendarSheet.tsx';
import { ContractSheet } from './sheets/ContractSheet.tsx';
import { Stage } from './stage/Stage.tsx';
import './App.css';

type Sheet = 'calendar' | 'contract' | null;
type ViewMode = 'simple' | 'detailed';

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
  const [viewMode, setViewMode] = useState<ViewMode>('simple');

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
  const workProgress = workdayProgress(now, resolved);
  const commuteProgress = nextCommuteProgress(now, resolved);
  const minutesUntilEnd = minutesUntilWorkEnd(now, resolved);
  const minutesUntilCommute = minutesUntilNextCommute(now, resolved);
  const isWorking = state === 'working';
  const earnedFormat = viewMode === 'simple' ? 'integer' : 'decimal';

  useEffect(() => {
    if (!isWorking) return;

    void setScreenAwake(true);

    // 토스 앱을 벗어나면 항상 켜짐 모드가 풀릴 수 있어서 돌아올 때 다시 건다.
    function reapplyOnForeground() {
      if (document.visibilityState === 'visible') void setScreenAwake(true);
    }

    document.addEventListener('visibilitychange', reapplyOnForeground);
    return () => {
      document.removeEventListener('visibilitychange', reapplyOnForeground);
      void setScreenAwake(false);
    };
  }, [isWorking]);

  const detailProgressBar = isWorking ? (
    <WinProgressBar
      label="퇴근까지"
      value={workProgress}
      remainingMinutes={minutesUntilEnd}
      ariaLabel="퇴근까지 남은 시간"
    />
  ) : (
    <WinProgressBar
      label="다음 출근까지"
      value={commuteProgress}
      remainingMinutes={minutesUntilCommute}
      ariaLabel="다음 출근까지 남은 시간"
    />
  );

  function commit(next: AppSettings) {
    setSettings(next);
    void saveSettings(next);
  }

  return (
    <div className="app">
      <div className="scene">
        <div className="hero">
          <section
            className={isWorking ? 'hero-window is-live' : 'hero-window'}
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
              <div
                className="earned-radios"
                role="radiogroup"
                aria-label="보기 방식"
              >
                <label className="win-radio">
                  <input
                    type="radio"
                    name="earned-view"
                    checked={viewMode === 'simple'}
                    onChange={() => setViewMode('simple')}
                  />
                  <span>간단히</span>
                </label>
                <label className="win-radio">
                  <input
                    type="radio"
                    name="earned-view"
                    checked={viewMode === 'detailed'}
                    onChange={() => setViewMode('detailed')}
                  />
                  <span>자세히</span>
                </label>
              </div>
              <div
                className={
                  state === 'dayOff' ? 'hero-tab-panel is-day-off' : 'hero-tab-panel'
                }
              >
                {state === 'dayOff' ? (
                  <>
                    <p className="day-off-message" role="status" aria-live="polite">
                      {dayOffHeadline()}
                    </p>
                    {viewMode === 'detailed' ? (
                      <div className="earned-detail">{detailProgressBar}</div>
                    ) : null}
                  </>
                ) : (
                  <>
                    <div
                      className={
                        state === 'afterWork'
                          ? 'earned-field is-done'
                          : 'earned-field'
                      }
                    >
                      <p
                        className="win-progress-label earned-label"
                        role="status"
                        aria-label={
                          isWorking ? `${panelLabel(state)}, 실시간` : panelLabel(state)
                        }
                      >
                        {panelLabel(state)}
                        {state === 'beforeWork' || state === 'working' ? (
                          <span className="earned-label-dots" aria-hidden="true" />
                        ) : null}
                      </p>
                      <div className="earned-display" aria-live="polite">
                        <span className="earned-amount">
                          <span className="earned-value">
                            {formatWon(earned, earnedFormat)}
                          </span>
                          <span className="earned-unit">원</span>
                        </span>
                      </div>
                    </div>
                    {viewMode === 'detailed' ? (
                      <div className="earned-detail">{detailProgressBar}</div>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          </section>
        </div>
        <Stage
          working={isWorking}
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
