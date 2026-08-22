import type { ReactNode } from 'react';
import {
  chair,
  coffee,
  desk,
  hamsterWork,
} from '../assets/stickers/index.ts';
import { AwaySign } from './AwaySign.tsx';
import { Sticker } from './Sticker.tsx';
import './Desk.css';
import './Hamster.css';

type DeskProps = {
  working: boolean;
  children: ReactNode;
};

export function Desk({ working, children }: DeskProps) {
  return (
    <div className="desk-scene">
      <div className="desk-props">{children}</div>
      <div className="desk-top">
        <Sticker src={chair} className="office-chair" />
        {working ? (
          <>
            <Sticker
              src={coffee}
              className="stage-deco stage-deco-coffee"
            />
            <Sticker src={hamsterWork} className="hamster" rotate={3} />
          </>
        ) : (
          <AwaySign />
        )}
        <Sticker src={desk} className="desk-frame" />
      </div>
    </div>
  );
}
