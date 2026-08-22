import { formatRemainingDuration } from '../earnings/index.ts';

type WinProgressBarProps = {
  label: string;
  value: number;
  remainingMinutes: number;
  ariaLabel: string;
};

export function WinProgressBar({
  label,
  value,
  remainingMinutes,
  ariaLabel,
}: WinProgressBarProps) {
  const percentValue = Math.min(100, Math.max(0, value * 100));
  const timeLabel = formatRemainingDuration(remainingMinutes);

  return (
    <div className="win-progress-field">
      <span className="win-progress-label">{label}</span>
      <div
        className="win-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percentValue)}
        aria-valuetext={`${timeLabel} 남음`}
        aria-label={ariaLabel}
      >
        <div className="win-progress-fill" style={{ width: `${percentValue}%` }} />
        <span className="win-progress-text-track">{timeLabel}</span>
        {percentValue > 0 ? (
          <div
            className="win-progress-text-mask"
            style={{ width: `${percentValue}%` }}
          >
            <span
              className="win-progress-text-fill"
              style={{ width: `${10000 / percentValue}%` }}
            >
              {timeLabel}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
