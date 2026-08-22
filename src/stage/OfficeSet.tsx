import type { RefObject } from 'react';
import {
  clock,
  officeWindow,
} from '../assets/stickers/index.ts';
import {
  MovableItem,
  type StickerId,
  type StickerLayout,
  type StickerPosition,
} from './MovableItem.tsx';
import { Sticker } from './Sticker.tsx';
import './OfficeSet.css';

type OfficeSetProps = {
  editing: boolean;
  layout: StickerLayout;
  order: StickerId[];
  containerRef: RefObject<HTMLDivElement | null>;
  onMove: (id: StickerId, position: StickerPosition) => void;
  onBringToFront: (id: StickerId) => void;
  onRequestEdit: () => void;
};

export function OfficeSet({
  editing,
  layout,
  order,
  containerRef,
  onMove,
  onBringToFront,
  onRequestEdit,
}: OfficeSetProps) {
  return (
    <div className="office-set">
      <MovableItem
        id="window"
        label="창문"
        className="office-window"
        editing={editing}
        position={layout.window}
        stackIndex={order.indexOf('window') + 1}
        containerRef={containerRef}
        onMove={onMove}
        onBringToFront={onBringToFront}
        onRequestEdit={onRequestEdit}
      >
        <Sticker src={officeWindow} rotate={-4} />
      </MovableItem>
      <MovableItem
        id="clock"
        label="시계"
        className="office-clock"
        editing={editing}
        position={layout.clock}
        stackIndex={order.indexOf('clock') + 1}
        containerRef={containerRef}
        onMove={onMove}
        onBringToFront={onBringToFront}
        onRequestEdit={onRequestEdit}
      >
        <Sticker src={clock} rotate={5} />
      </MovableItem>
    </div>
  );
}
