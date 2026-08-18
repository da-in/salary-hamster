type ContractPropProps = {
  salary: number;
  start: string;
  end: string;
  onOpen: () => void;
};

export function ContractProp({ salary, start, end, onOpen }: ContractPropProps) {
  return (
    <button type="button" className="prop contract-prop" onClick={onOpen}>
      <span className="prop-label">근로계약서</span>
      <span className="contract-prop-card">
        <span className="contract-prop-salary">
          {salary.toLocaleString('ko-KR')}원
        </span>
        <span className="contract-prop-hours">
          {start}–{end}
        </span>
      </span>
    </button>
  );
}
