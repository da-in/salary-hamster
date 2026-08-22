import { useState } from "react";
import type { AppSettings } from "../earnings/index.ts";
import { stamp } from "../assets/stickers/index.ts";
import { Sticker } from "../stage/Sticker.tsx";
import "./ContractSheet.css";

type ContractSheetProps = {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onClose: () => void;
};

function digitsOnly(value: string): string {
  return value.replace(/[^\d]/g, "");
}

function signedDate(date = new Date()): string {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function ContractSheet({
  settings,
  onChange,
  onClose,
}: ContractSheetProps) {
  const [salaryText, setSalaryText] = useState(
    String(Math.floor(settings.salary)),
  );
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
    <div className="contract-root">
      <button
        type="button"
        className="contract-backdrop"
        aria-label="닫기"
        onClick={onClose}
      />
      <div className="contract-stage">
        <article
          className="contract-paper"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contract-title"
        >
          <header className="contract-window-titlebar">
            <span>EMPLOYMENT_CONTRACT.DOC</span>
            <button type="button" className="contract-close" onClick={onClose}>
              ×
            </button>
          </header>
          <div className="contract-frame">
            <h2 id="contract-title" className="contract-title">
              근로계약서
            </h2>
            <p className="contract-preamble">나는 아래와 같이 근무 함미다.</p>

            <section className="contract-article">
              <h3>
                제1조 <span>(임금)</span>
              </h3>
              <p className="contract-clause">
                월급은 금
                <label className="contract-blank is-salary">
                  <input
                    inputMode="numeric"
                    aria-label="월급"
                    value={Number(digitsOnly(salaryText) || "0").toLocaleString(
                      "ko-KR",
                    )}
                    onChange={(event) => {
                      const next = digitsOnly(event.target.value);
                      setSalaryText(next);
                      commitSalary(next);
                    }}
                  />
                </label>
                원으로 한다.
              </p>
            </section>

            <section className="contract-article">
              <h3>
                제2조 <span>(근로시간)</span>
              </h3>
              <p className="contract-clause is-time-clause">
                <span className="contract-clause-line">
                  출근
                  <label className="contract-blank is-time">
                    <input
                      type="time"
                      aria-label="출근 시각"
                      value={start}
                      onChange={(event) => commitTimes(event.target.value, end)}
                    />
                  </label>
                  부터
                </span>
                <span className="contract-clause-line">
                  퇴근
                  <label className="contract-blank is-time">
                    <input
                      type="time"
                      aria-label="퇴근 시각"
                      value={end}
                      onChange={(event) => commitTimes(start, event.target.value)}
                    />
                  </label>
                  까지로 한다.
                </span>
              </p>
            </section>

            <p className="contract-date">{signedDate()}</p>

            <div className="contract-sign">
              <p className="contract-sign-role">근로자</p>
              <div className="contract-sign-row">
                <p className="contract-sign-name">햄사원</p>
                <Sticker src={stamp} className="contract-sign-stamp" rotate={-8} />
              </div>
              <span className="contract-sign-line" />
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
