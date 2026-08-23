import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarProp } from './CalendarProp.tsx';
import { ContractProp } from './ContractProp.tsx';
import { Desk } from './Desk.tsx';
import {
  type StickerId,
  type StickerLayout,
  type StickerPosition,
} from './MovableItem.tsx';
import { OfficeSet } from './OfficeSet.tsx';
import './Props.css';
import './Stage.css';

type StageProps = {
  working: boolean;
  customizeSlot: HTMLElement | null;
  onOpenCalendar: () => void;
  onOpenContract: () => void;
};

const LAYOUT_STORAGE_KEY = 'hamster-salary-counter.sticker-layout';
const ORDER_STORAGE_KEY = 'hamster-salary-counter.sticker-order';

const defaultStickerLayout: StickerLayout = {
  window: { x: 0.27, y: 68 },
  clock: { x: 0.8, y: 68 },
  chair: { x: 0.51, y: 194 },
  coffee: { x: 0.7, y: 145 },
  hamster: { x: 0.51, y: 300 },
  away: { x: 0.36, y: 168 },
  desk: { x: 0.51, y: 247 },
  calendar: { x: 0.13, y: 318 },
  contract: { x: 0.87, y: 306 },
};

const stickerIds = Object.keys(defaultStickerLayout) as StickerId[];
const defaultStickerOrder: StickerId[] = [
  'window',
  'clock',
  'chair',
  'desk',
  'away',
  'coffee',
  'hamster',
  'contract',
  'calendar',
];
const LEGACY_STAGE_HEIGHT = 320;

function isPosition(value: unknown): value is StickerPosition {
  if (typeof value !== 'object' || value == null) return false;
  const position = value as Partial<StickerPosition>;
  return (
    typeof position.x === 'number' &&
    Number.isFinite(position.x) &&
    position.x >= 0 &&
    position.x <= 1 &&
    typeof position.y === 'number' &&
    Number.isFinite(position.y) &&
    position.y >= 0 &&
    position.y <= 2000
  );
}

function migratePosition(position: StickerPosition): StickerPosition {
  if (position.y > 1) return position;
  return { x: position.x, y: position.y * LEGACY_STAGE_HEIGHT };
}

function loadStickerLayout(): StickerLayout {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (raw == null) return defaultStickerLayout;
    const parsed = JSON.parse(raw) as Partial<StickerLayout>;
    const layout = { ...defaultStickerLayout };
    for (const id of stickerIds) {
      if (isPosition(parsed[id])) layout[id] = migratePosition(parsed[id]);
    }
    return layout;
  } catch {
    return defaultStickerLayout;
  }
}

const POSITION_X_EPSILON = 0.001;
const POSITION_Y_EPSILON = 1;

function isSamePosition(left: StickerPosition, right: StickerPosition) {
  return (
    Math.abs(left.x - right.x) <= POSITION_X_EPSILON &&
    Math.abs(left.y - right.y) <= POSITION_Y_EPSILON
  );
}

function isDefaultOffice(
  layout: StickerLayout,
  order: StickerId[],
) {
  return (
    stickerIds.every((id) => isSamePosition(layout[id], defaultStickerLayout[id])) &&
    order.length === defaultStickerOrder.length &&
    order.every((id, index) => id === defaultStickerOrder[index])
  );
}

function loadStickerOrder(): StickerId[] {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(ORDER_STORAGE_KEY) ?? 'null',
    ) as unknown;
    if (
      !Array.isArray(parsed) ||
      parsed.length !== stickerIds.length ||
      new Set(parsed).size !== stickerIds.length ||
      !parsed.every((id) => stickerIds.includes(id as StickerId))
    ) {
      return defaultStickerOrder;
    }
    return parsed as StickerId[];
  } catch {
    return defaultStickerOrder;
  }
}

export function Stage({
  working,
  customizeSlot,
  onOpenCalendar,
  onOpenContract,
}: StageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stickerLayout, setStickerLayout] = useState(loadStickerLayout);
  const [stickerOrder, setStickerOrder] = useState(loadStickerOrder);

  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(stickerLayout));
    } catch {
      /* ignore quota / private mode */
    }
  }, [stickerLayout]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(stickerOrder));
    } catch {
      /* ignore quota / private mode */
    }
  }, [stickerOrder]);

  function moveSticker(id: StickerId, position: StickerPosition) {
    setStickerLayout((current) => ({ ...current, [id]: position }));
  }

  function bringStickerToFront(id: StickerId) {
    setStickerOrder((current) => [
      ...current.filter((stickerId) => stickerId !== id),
      id,
    ]);
  }

  const customizeToolbar = (
    <div className="stage-customize">
      {isEditing ? (
        <>
          <span className="stage-customize-hint">끌어서 옮겨보세요</span>
          <button
            type="button"
            className="stage-customize-button"
            disabled={isDefaultOffice(stickerLayout, stickerOrder)}
            onClick={() => {
              setStickerLayout(defaultStickerLayout);
              setStickerOrder(defaultStickerOrder);
            }}
          >
            초기화
          </button>
          <button
            type="button"
            className="stage-customize-button is-primary"
            onClick={() => setIsEditing(false)}
          >
            완료
          </button>
        </>
      ) : (
        <button
          type="button"
          className="stage-customize-button"
          onClick={() => setIsEditing(true)}
        >
          사무실 꾸미기
        </button>
      )}
    </div>
  );

  return (
    <div
      className={isEditing ? 'stage is-editing' : 'stage'}
      ref={stageRef}
    >
      {customizeSlot ? createPortal(customizeToolbar, customizeSlot) : null}
      <OfficeSet
        editing={isEditing}
        layout={stickerLayout}
        order={stickerOrder}
        containerRef={stageRef}
        onMove={moveSticker}
        onBringToFront={bringStickerToFront}
        onRequestEdit={() => setIsEditing(true)}
      />
      <Desk
        working={working}
        calendar={
          <CalendarProp onOpen={onOpenCalendar} disabled={isEditing} />
        }
        contract={
          <ContractProp onOpen={onOpenContract} disabled={isEditing} />
        }
        editing={isEditing}
        layout={stickerLayout}
        order={stickerOrder}
        containerRef={stageRef}
        onMove={moveSticker}
        onBringToFront={bringStickerToFront}
        onRequestEdit={() => setIsEditing(true)}
      />
    </div>
  );
}
