import type { ReactNode } from 'react';
import { Illustration } from '../assets/illustrations/Illustration.tsx';
import awaySignImage from '../assets/illustrations/away-sign.png';
import coffeeImage from '../assets/illustrations/coffee.png';
import deskImage from '../assets/illustrations/desk.png';
import hamsterImage from '../assets/illustrations/hamster.png';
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
        {working ? (
          <>
            <Illustration src={coffeeImage} className="stage-deco stage-deco-coffee" />
            <Illustration src={hamsterImage} className="hamster" />
          </>
        ) : (
          <Illustration src={awaySignImage} className="away-sign" />
        )}
        <Illustration src={deskImage} className="desk-frame" />
      </div>
    </div>
  );
}
