import { Illustration } from '../assets/illustrations/Illustration.tsx';
import contractImage from '../assets/illustrations/contract.png';

type ContractPropProps = {
  onOpen: () => void;
};

export function ContractProp({ onOpen }: ContractPropProps) {
  return (
    <button type="button" className="prop contract-prop" onClick={onOpen}>
      <span className="prop-label">근로계약서</span>
      <Illustration src={contractImage} className="prop-icon" />
    </button>
  );
}
