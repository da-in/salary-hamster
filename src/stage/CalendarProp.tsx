type CalendarPropProps = {
  monthLabel: string;
  workdayCount: number;
  onOpen: () => void;
};

export function CalendarProp({ monthLabel, workdayCount, onOpen }: CalendarPropProps) {
  const [, month] = monthLabel.split('-');
  const monthNumber = Number(month);

  return (
    <button type="button" className="prop calendar-prop" onClick={onOpen}>
      <span className="prop-label">이번 달 근무일</span>
      <span className="calendar-prop-card">
        <span className="calendar-prop-bind" />
        <span className="calendar-prop-month">
          {Number.isFinite(monthNumber) ? `${monthNumber}월` : monthLabel}
        </span>
        <span className="calendar-prop-count">{workdayCount}일</span>
      </span>
    </button>
  );
}
