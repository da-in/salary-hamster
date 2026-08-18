import { useState } from 'react';
import type { AppSettings } from '../earnings/index.ts';
import { Sheet } from './Sheet.tsx';
import './ContractSheet.css';

type ContractSheetProps = {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onClose: () => void;
};

function digitsOnly(value: string): string {
  return value.replace(/[^\d]/g, '');
}

export function ContractSheet({ settings, onChange, onClose }: ContractSheetProps) {
  const [salaryText, setSalaryText] = useState(String(Math.floor(settings.salary)));
  const [start, setStart] = useState(settings.start);
  const [end, setEnd] = useState(settings.end);

  function commitSalary(raw: string) {
    const next = Number(digitsOnly(raw));
    if (!Number.isFinite(next) || next < 0) return;
    onChange({ ...settings, salary: next, start, end });
  }

  function commitTimes(nextStart: string, nextEnd: string) {
    setStart(nextStart);
    setEnd(nextEnd);
    const salary = Number(digitsOnly(salaryText));
    onChange({
      ...settings,
      salary: Number.isFinite(salary) ? salary : settings.salary,
      start: nextStart,
      end: nextEnd,
    });
  }

  return (
    <Sheet title="근로계약서" onClose={onClose}>
      <p className="contract-preamble">아래와 같이 근무 함미다.</p>
      <label className="field">
        <span>월급</span>
        <input
          inputMode="numeric"
          value={Number(digitsOnly(salaryText) || '0').toLocaleString('ko-KR')}
          onChange={(event) => {
            const next = digitsOnly(event.target.value);
            setSalaryText(next);
            commitSalary(next);
          }}
        />
      </label>
      <label className="field">
        <span>출근</span>
        <input
          type="time"
          value={start}
          onChange={(event) => commitTimes(event.target.value, end)}
        />
      </label>
      <label className="field">
        <span>퇴근</span>
        <input
          type="time"
          value={end}
          onChange={(event) => commitTimes(start, event.target.value)}
        />
      </label>
      <div className="contract-sign">
        <p className="contract-sign-role">근로자</p>
        <div className="contract-sign-row">
          <p className="contract-sign-name">햄사원</p>
          <svg
            className="contract-sign-stamp"
            viewBox="0 0 72 72"
            aria-hidden="true"
          >
            <circle
              cx="36"
              cy="36"
              r="31"
              fill="none"
              stroke="#1a1a1a"
              strokeWidth="2.6"
            />
            <path
              d="M22 32c-6-12 4-16 10-6"
              fill="none"
              stroke="#1a1a1a"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M50 32c6-12-4-16-10-6"
              fill="none"
              stroke="#1a1a1a"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M16 38c0-14 9-22 20-22s20 8 20 22-9 20-20 20-20-6-20-20z"
              fill="none"
              stroke="#1a1a1a"
              strokeWidth="2.2"
            />
            <circle cx="30" cy="38" r="2.2" fill="#1a1a1a" />
            <circle cx="42" cy="38" r="2.2" fill="#1a1a1a" />
            <path
              d="M32 46c2 3 4 3 6 0"
              fill="none"
              stroke="#1a1a1a"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <span className="contract-sign-line" />
      </div>
    </Sheet>
  );
}
