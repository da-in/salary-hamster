import { calendar } from '../assets/stickers/index.ts';
import { Sticker } from './Sticker.tsx';

type CalendarPropProps = {
  onOpen: () => void;
  disabled?: boolean;
};

export function CalendarProp({ onOpen, disabled = false }: CalendarPropProps) {
  return (
    <button
      type="button"
      className="prop calendar-prop"
      onClick={onOpen}
      disabled={disabled}
    >
      <Sticker src={calendar} className="prop-icon" rotate={-5} />
      <span className="prop-label">근무일정</span>
    </button>
  );
}
