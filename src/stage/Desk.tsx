import type { ReactNode } from 'react';
import { Hamster } from './Hamster.tsx';
import './Desk.css';

type DeskProps = {
  working: boolean;
  children: ReactNode;
};

export function Desk({ working, children }: DeskProps) {
  return (
    <div className="desk-scene">
      <div className="desk-props">{children}</div>
      <div className="desk-top">
        <Hamster working={working} />
        <svg className="desk-frame" viewBox="0 0 320 72" aria-hidden="true">
          <path
            d="M10 16c36-8 88 8 150 0 58-8 118 6 150 0v16c-34 8-90-6-150 2-56 8-112-4-150-2z"
            fill="none"
            stroke="#1a1a1a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M52 30c2 16-2 30 1 42"
            fill="none"
            stroke="#1a1a1a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M268 28c-2 16 2 30-1 42"
            fill="none"
            stroke="#1a1a1a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
