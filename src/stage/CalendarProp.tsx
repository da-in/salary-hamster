import { calendar } from '../assets/stickers/index.ts';
import { Sticker } from './Sticker.tsx';

type CalendarPropProps = {
  onOpen: () => void;
};

export function CalendarProp({ onOpen }: CalendarPropProps) {
  return (
    <button type="button" className="prop calendar-prop" onClick={onOpen}>
      <Sticker src={calendar} className="prop-icon" rotate={-5} />
      <span className="prop-label">근무일정</span>
    </button>
  );
}
