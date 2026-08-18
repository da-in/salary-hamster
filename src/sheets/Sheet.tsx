import type { ReactNode } from 'react';
import './Sheet.css';

type SheetProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Sheet({ title, onClose, children }: SheetProps) {
  return (
    <div className="sheet-root">
      <button type="button" className="sheet-backdrop" aria-label="닫기" onClick={onClose} />
      <div className="sheet-panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <header className="sheet-header">
          <h2 id="sheet-title">{title}</h2>
          <button type="button" className="sheet-close" onClick={onClose}>
            닫기
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
