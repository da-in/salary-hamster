import { hamsterAway } from '../assets/stickers/index.ts';
import { Sticker } from './Sticker.tsx';

export function AwaySign() {
  return (
    <div className="away-sign">
      <Sticker src={hamsterAway} className="away-sign-sticker" rotate={-3} />
    </div>
  );
}
