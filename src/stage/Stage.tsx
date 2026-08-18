import { CalendarProp } from './CalendarProp.tsx';
import { ContractProp } from './ContractProp.tsx';
import { Desk } from './Desk.tsx';
import './Props.css';
import './Stage.css';

type StageProps = {
  working: boolean;
  monthLabel: string;
  workdayCount: number;
  salary: number;
  start: string;
  end: string;
  onOpenCalendar: () => void;
  onOpenContract: () => void;
};

export function Stage({
  working,
  monthLabel,
  workdayCount,
  salary,
  start,
  end,
  onOpenCalendar,
  onOpenContract,
}: StageProps) {
  return (
    <div className="stage">
      <Desk working={working}>
        <CalendarProp
          monthLabel={monthLabel}
          workdayCount={workdayCount}
          onOpen={onOpenCalendar}
        />
        <ContractProp salary={salary} start={start} end={end} onOpen={onOpenContract} />
      </Desk>
    </div>
  );
}
