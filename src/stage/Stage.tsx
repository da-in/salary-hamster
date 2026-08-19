import { CalendarProp } from './CalendarProp.tsx';
import { ContractProp } from './ContractProp.tsx';
import { Desk } from './Desk.tsx';
import { OfficeSet } from './OfficeSet.tsx';
import './Props.css';
import './Stage.css';

type StageProps = {
  now: Date;
  working: boolean;
  onOpenCalendar: () => void;
  onOpenContract: () => void;
};

export function Stage({
  now,
  working,
  onOpenCalendar,
  onOpenContract,
}: StageProps) {
  return (
    <div className="stage">
      <OfficeSet now={now} />
      <Desk working={working}>
        <CalendarProp onOpen={onOpenCalendar} />
        <ContractProp onOpen={onOpenContract} />
      </Desk>
    </div>
  );
}
