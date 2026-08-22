import { contract } from '../assets/stickers/index.ts';
import { Sticker } from './Sticker.tsx';

type ContractPropProps = {
  onOpen: () => void;
};

export function ContractProp({ onOpen }: ContractPropProps) {
  return (
    <button type="button" className="prop contract-prop" onClick={onOpen}>
      <Sticker src={contract} className="prop-icon" rotate={6} />
      <span className="prop-label">근로계약서</span>
    </button>
  );
}
