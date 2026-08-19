import { Illustration } from '../assets/illustrations/Illustration.tsx';
import calendarImage from '../assets/illustrations/calendar.png';

type CalendarPropProps = {
  onOpen: () => void;
};

export function CalendarProp({ onOpen }: CalendarPropProps) {
  return (
    <button type="button" className="prop calendar-prop" onClick={onOpen}>
      <span className="prop-label">근무일정</span>
      <Illustration src={calendarImage} className="prop-icon" />
    </button>
  );
}
