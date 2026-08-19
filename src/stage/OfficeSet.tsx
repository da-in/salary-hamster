import { useId } from 'react';
import './OfficeSet.css';

type OfficeSetProps = {
  now: Date;
};

export function OfficeSet({ now }: OfficeSetProps) {
  return (
    <div className="office-set" aria-hidden="true">
      <Window />
      <Clock now={now} />
    </div>
  );
}

function Window() {
  const clipId = `office-glass-${useId().replaceAll(':', '')}`;

  return (
    <svg
      className="office-window"
      viewBox="0 0 160 148"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M24 20c2.2-2.4 112-3.2 114.6 1.6 2.8 3.4 3.4 86.2-1 91.2-2.8 3.2-110.4 4.4-114.8-0.6C18.4 107 19.2 26 24 20Z" />
        </clipPath>
      </defs>
      <path
        className="office-sky"
        d="M24 20c2.2-2.4 112-3.2 114.6 1.6 2.8 3.4 3.4 86.2-1 91.2-2.8 3.2-110.4 4.4-114.8-0.6C18.4 107 19.2 26 24 20Z"
        clipPath={`url(#${clipId})`}
      />
      <g clipPath={`url(#${clipId})`}>
        <path
          className="office-building"
          d="M28 118V76h14V64h22v18h12v36H28Z"
        />
        <path
          className="office-building"
          d="M88 118V84h14V58h22v22h16v38H88Z"
        />
        <path
          className="office-building is-far"
          d="M96 58V34h18v24H96Z"
        />
        <g className="office-lights">
          <rect x="32" y="82" width="5" height="6" rx="0.8" />
          <rect x="42" y="82" width="5" height="6" rx="0.8" />
          <rect x="32" y="94" width="5" height="6" rx="0.8" />
          <rect x="42" y="94" width="5" height="6" rx="0.8" />
          <rect x="48" y="70" width="5" height="6" rx="0.8" />
          <rect x="94" y="90" width="5" height="6" rx="0.8" />
          <rect x="104" y="90" width="5" height="6" rx="0.8" />
          <rect x="94" y="102" width="5" height="6" rx="0.8" />
          <rect x="108" y="66" width="5" height="6" rx="0.8" />
          <rect x="118" y="66" width="5" height="6" rx="0.8" />
          <rect x="108" y="78" width="5" height="6" rx="0.8" />
        </g>
      </g>
      <path
        className="office-stroke"
        d="M22 18c2.4-3 116.4-3.8 119.2 1.8 2.6 3.6 3.8 90.6-1.2 96.2-3 3.4-114.8 4.8-119.6-0.4C15.8 110.2 16.6 24.4 22 18Z"
      />
      <path
        className="office-stroke office-stroke-thin"
        d="M80.6 20.4c0.8 28.6 1.2 56.8-0.4 91.2"
      />
      <path
        className="office-stroke office-stroke-thin"
        d="M23.2 66.6c38.4 1.2 74.8 0.4 113.6-1.2"
      />
      <path
        className="office-sill"
        d="M10 114.5c46-2.2 94-1.6 140.6 1.2 2.4 0.4 3.6 3.4 1.6 6.2-2.2 3-136.8 4.4-143.2 0.6-2.6-1.6-2-6.2 1-8Z"
      />
    </svg>
  );
}

function Clock({ now }: { now: Date }) {
  const minutes =
    now.getMinutes() + now.getSeconds() / 60 + now.getMilliseconds() / 60_000;
  const hours = (now.getHours() % 12) + minutes / 60;
  const hourAngle = hours * 30;
  const minuteAngle = minutes * 6;

  return (
    <svg
      className="office-clock"
      viewBox="0 0 100 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        className="office-stroke"
        d="M47 26c0.6-11.4 6.8-11.8 7.2 0"
      />
      <circle className="office-clock-hub" cx="50.4" cy="14.5" r="2.6" />
      <circle className="office-clock-face office-stroke" cx="50" cy="62" r="36" />
      <g className="office-clock-ticks">
        <path d="M50 32v7" />
        <path d="M50 85v7" />
        <path d="M21 62h7" />
        <path d="M72 62h7" />
        <path d="M29.4 41.2 34 45.4" />
        <path d="M66 78.6 70.6 82.8" />
        <path d="M29.4 82.8 34 78.6" />
        <path d="M66 45.4 70.6 41.2" />
      </g>
      <g className="office-clock-hands" transform={`rotate(${hourAngle} 50 62)`}>
        <path d="M50 62v-16" />
      </g>
      <g className="office-clock-hands is-minute" transform={`rotate(${minuteAngle} 50 62)`}>
        <path d="M50 62v-24" />
      </g>
      <circle className="office-clock-hub" cx="50" cy="62" r="3.2" />
    </svg>
  );
}
