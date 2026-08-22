import type { ReactNode, RefObject } from 'react';
import {
  chair,
  coffee,
  desk,
  hamsterWork,
} from '../assets/stickers/index.ts';
import { AwaySign } from './AwaySign.tsx';
import {
  MovableItem,
  type StickerId,
  type StickerLayout,
  type StickerPosition,
} from './MovableItem.tsx';
import { Sticker } from './Sticker.tsx';
import './Desk.css';
import './Hamster.css';

type DeskProps = {
  working: boolean;
  calendar: ReactNode;
  contract: ReactNode;
  editing: boolean;
  layout: StickerLayout;
  order: StickerId[];
  containerRef: RefObject<HTMLDivElement | null>;
  onMove: (id: StickerId, position: StickerPosition) => void;
  onBringToFront: (id: StickerId) => void;
  onRequestEdit: () => void;
};

export function Desk({
  working,
  calendar,
  contract,
  editing,
  layout,
  order,
  containerRef,
  onMove,
  onBringToFront,
  onRequestEdit,
}: DeskProps) {
  const movableProps = {
    editing,
    containerRef,
    onMove,
    onBringToFront,
    onRequestEdit,
  };

  return (
    <div className="desk-scene">
      <MovableItem
        {...movableProps}
        id="chair"
        label="의자"
        className="desk-item office-chair-item"
        position={layout.chair}
        stackIndex={order.indexOf('chair') + 1}
      >
        <Sticker src={chair} className="office-chair" />
      </MovableItem>
      <MovableItem
        {...movableProps}
        id="coffee"
        label="커피"
        className="desk-item coffee-item"
        position={layout.coffee}
        stackIndex={order.indexOf('coffee') + 1}
      >
        <Sticker src={coffee} className="stage-deco-coffee" />
      </MovableItem>
      {working || editing ? (
        <MovableItem
          {...movableProps}
          id="hamster"
          label="햄스터"
          className="desk-item hamster-item"
          position={layout.hamster}
          stackIndex={order.indexOf('hamster') + 1}
        >
          <Sticker src={hamsterWork} className="hamster" rotate={3} />
        </MovableItem>
      ) : null}
      {!working || editing ? (
        <MovableItem
          {...movableProps}
          id="away"
          label="부재중 표시"
          className="desk-item away-item"
          position={layout.away}
          stackIndex={order.indexOf('away') + 1}
        >
          <AwaySign />
        </MovableItem>
      ) : null}
      <MovableItem
        {...movableProps}
        id="desk"
        label="책상"
        className="desk-item desk-frame-item"
        position={layout.desk}
        stackIndex={order.indexOf('desk') + 1}
      >
        <Sticker src={desk} className="desk-frame" />
      </MovableItem>
      <MovableItem
        {...movableProps}
        id="calendar"
        label="근무일정"
        className="desk-item calendar-item"
        position={layout.calendar}
        stackIndex={order.indexOf('calendar') + 1}
      >
        {calendar}
      </MovableItem>
      <MovableItem
        {...movableProps}
        id="contract"
        label="근로계약서"
        className="desk-item contract-item"
        position={layout.contract}
        stackIndex={order.indexOf('contract') + 1}
      >
        {contract}
      </MovableItem>
    </div>
  );
}
