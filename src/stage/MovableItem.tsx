import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import './MovableItem.css';

export type StickerId =
  | 'window'
  | 'clock'
  | 'chair'
  | 'coffee'
  | 'hamster'
  | 'away'
  | 'desk'
  | 'calendar'
  | 'contract';

export type StickerPosition = {
  x: number;
  y: number;
};

export type StickerLayout = Record<StickerId, StickerPosition>;

type MovableItemProps = {
  id: StickerId;
  label: string;
  className: string;
  children: ReactNode;
  editing: boolean;
  position: StickerPosition;
  stackIndex: number;
  containerRef: RefObject<HTMLDivElement | null>;
  onMove: (id: StickerId, position: StickerPosition) => void;
  onBringToFront: (id: StickerId) => void;
  onRequestEdit: () => void;
};

const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_TOLERANCE = 8;
const KEYBOARD_X_STEP = 0.025;
const KEYBOARD_Y_STEP = 8;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function MovableItem({
  id,
  label,
  className,
  children,
  editing,
  position,
  stackIndex,
  containerRef,
  onMove,
  onBringToFront,
  onRequestEdit,
}: MovableItemProps) {
  const longPressTimer = useRef<number | null>(null);
  const longPressActivated = useRef(false);
  const pointerStart = useRef({ x: 0, y: 0 });
  const lastPointer = useRef({ x: 0, y: 0 });
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  function clearLongPress() {
    if (longPressTimer.current == null) return;
    window.clearTimeout(longPressTimer.current);
    longPressTimer.current = null;
  }

  function startDragging(
    clientX: number,
    clientY: number,
    element: HTMLDivElement,
  ) {
    const rect = element.getBoundingClientRect();
    dragOffset.current = {
      x: clientX - (rect.left + rect.width / 2),
      y: clientY - (rect.top + rect.height / 2),
    };
    dragging.current = true;
    setIsDragging(true);
  }

  function moveTo(clientX: number, clientY: number, element: HTMLDivElement) {
    const container = containerRef.current;
    if (container == null) return;
    const containerRect = container.getBoundingClientRect();
    const itemRect = element.getBoundingClientRect();
    const halfWidth = itemRect.width / 2;
    const halfHeight = itemRect.height / 2;
    const centerX = clamp(
      clientX - containerRect.left - dragOffset.current.x,
      halfWidth,
      containerRect.width - halfWidth,
    );
    const centerY = clamp(
      clientY - containerRect.top - dragOffset.current.y,
      halfHeight,
      containerRect.height - halfHeight,
    );

    onMove(id, {
      x: centerX / containerRect.width,
      y: centerY,
    });
  }

  function beginDrag(
    clientX: number,
    clientY: number,
    element: HTMLDivElement,
    pointerId: number,
  ) {
    startDragging(clientX, clientY, element);
    onBringToFront(id);
    element.setPointerCapture(pointerId);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    pointerStart.current = { x: event.clientX, y: event.clientY };
    lastPointer.current = { x: event.clientX, y: event.clientY };
    longPressActivated.current = false;

    if (!editing) {
      const element = event.currentTarget;
      const pointerId = event.pointerId;
      longPressTimer.current = window.setTimeout(() => {
        longPressTimer.current = null;
        longPressActivated.current = true;
        onRequestEdit();
        beginDrag(
          lastPointer.current.x,
          lastPointer.current.y,
          element,
          pointerId,
        );
      }, LONG_PRESS_MS);
      return;
    }

    beginDrag(
      event.clientX,
      event.clientY,
      event.currentTarget,
      event.pointerId,
    );
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    lastPointer.current = { x: event.clientX, y: event.clientY };
    if (dragging.current) {
      moveTo(event.clientX, event.clientY, event.currentTarget);
      return;
    }
    if (!editing) {
      const distance = Math.hypot(
        event.clientX - pointerStart.current.x,
        event.clientY - pointerStart.current.y,
      );
      if (distance > LONG_PRESS_MOVE_TOLERANCE) clearLongPress();
    }
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    clearLongPress();
    dragging.current = false;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!editing) return;
    const changes: Partial<Record<typeof event.key, StickerPosition>> = {
      ArrowLeft: { x: position.x - KEYBOARD_X_STEP, y: position.y },
      ArrowRight: { x: position.x + KEYBOARD_X_STEP, y: position.y },
      ArrowUp: { x: position.x, y: position.y - KEYBOARD_Y_STEP },
      ArrowDown: { x: position.x, y: position.y + KEYBOARD_Y_STEP },
    };
    const next = changes[event.key];
    if (next == null) return;
    event.preventDefault();
    onBringToFront(id);

    const container = containerRef.current;
    const itemRect = event.currentTarget.getBoundingClientRect();
    const maxY = container == null
      ? Number.POSITIVE_INFINITY
      : container.clientHeight - itemRect.height / 2;
    onMove(id, {
      x: clamp(next.x, 0, 1),
      y: clamp(next.y, itemRect.height / 2, maxY),
    });
  }

  const style = {
    '--sticker-x': position.x,
    '--sticker-y': `${position.y}px`,
    zIndex: isDragging ? 100 : stackIndex,
  } as CSSProperties;

  return (
    <div
      className={[
        'movable-item',
        className,
        editing ? 'is-editing' : '',
        isDragging ? 'is-dragging' : '',
      ].filter(Boolean).join(' ')}
      style={style}
      draggable={false}
      role={editing ? 'button' : undefined}
      tabIndex={editing ? 0 : -1}
      aria-label={
        editing
          ? `${label} 이동. 드래그하거나 방향키를 사용하세요.`
          : undefined
      }
      onClickCapture={(event) => {
        if (editing || longPressActivated.current) {
          event.preventDefault();
          event.stopPropagation();
          longPressActivated.current = false;
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}
