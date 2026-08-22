import {
  clock,
  officeWindow,
} from '../assets/stickers/index.ts';
import { Sticker } from './Sticker.tsx';
import './OfficeSet.css';

export function OfficeSet() {
  return (
    <div className="office-set" aria-hidden="true">
      <Sticker
        src={officeWindow}
        className="office-window"
        rotate={-4}
      />
      <Sticker src={clock} className="office-clock" rotate={5} />
      <span className="office-chrome-orb is-large" />
      <span className="office-chrome-orb is-small" />
    </div>
  );
}
