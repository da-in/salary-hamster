import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarProp } from './CalendarProp.tsx';
import { ContractProp } from './ContractProp.tsx';
import { Desk } from './Desk.tsx';
import {
  DEFAULT_STICKER_SCALE,
  normalizeScale,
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

function placed(x: number, y: number): StickerPosition {
  return { x, y, scale: DEFAULT_STICKER_SCALE };
}

const defaultStickerLayout: StickerLayout = {
  window: placed(0.27, 68),
  clock: placed(0.8, 68),
  chair: placed(0.51, 194),
  coffee: placed(0.7, 145),
  hamster: placed(0.51, 300),
  away: placed(0.36, 168),
  desk: placed(0.51, 247),
  calendar: placed(0.13, 318),
  contract: placed(0.87, 306),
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
  const scale = normalizeScale(position.scale);
  if (position.y > 1) return { ...position, scale };
  return { x: position.x, y: position.y * LEGACY_STAGE_HEIGHT, scale };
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
const POSITION_SCALE_EPSILON = 0.02;

function isSamePosition(left: StickerPosition, right: StickerPosition) {
  return (
    Math.abs(left.x - right.x) <= POSITION_X_EPSILON &&
    Math.abs(left.y - right.y) <= POSITION_Y_EPSILON &&
    Math.abs(normalizeScale(left.scale) - normalizeScale(right.scale)) <=
      POSITION_SCALE_EPSILON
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
          <span className="stage-customize-hint">이동 · 두 손가락으로 크기</span>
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
