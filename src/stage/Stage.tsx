import { CalendarProp } from './CalendarProp.tsx';
import { ContractProp } from './ContractProp.tsx';
import { Desk } from './Desk.tsx';
import './Props.css';
import './Stage.css';

type StageProps = {
  working: boolean;
  onOpenCalendar: () => void;
  onOpenContract: () => void;
};

export function Stage({
  working,
  onOpenCalendar,
  onOpenContract,
}: StageProps) {
  return (
    <div className="stage">
      <Desk working={working}>
        <CalendarProp onOpen={onOpenCalendar} />
        <ContractProp onOpen={onOpenContract} />
      </Desk>
    </div>
  );
}
