import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  type WheelEvent,
} from 'react';
import { triggerHaptic } from '../sdk/haptic.ts';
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
  scale: number;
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
const KEYBOARD_SCALE_STEP = 0.08;
const WHEEL_SCALE_STEP = 0.06;
const MIN_PINCH_DISTANCE = 8;

export const DEFAULT_STICKER_SCALE = 1;
export const MIN_STICKER_SCALE = 0.55;
export const MAX_STICKER_SCALE = 1.85;

let activeStickerId: StickerId | null = null;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeScale(scale: unknown) {
  if (typeof scale !== 'number' || !Number.isFinite(scale)) {
    return DEFAULT_STICKER_SCALE;
  }
  return clamp(scale, MIN_STICKER_SCALE, MAX_STICKER_SCALE);
}

function pointerDistance(
  pointers: Map<number, { x: number; y: number }>,
) {
  const points = [...pointers.values()];
  if (points.length < 2) return 0;
  return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
}

function pointerMidpoint(
  pointers: Map<number, { x: number; y: number }>,
) {
  const points = [...pointers.values()];
  if (points.length < 2) return null;
  return {
    x: (points[0].x + points[1].x) / 2,
    y: (points[0].y + points[1].y) / 2,
  };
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
  const hostRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<number | null>(null);
  const longPressActivated = useRef(false);
  const pointerStart = useRef({ x: 0, y: 0 });
  const lastPointer = useRef({ x: 0, y: 0 });
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ startDistance: number; startScale: number } | null>(
    null,
  );
  const positionRef = useRef(position);
  const [isDragging, setIsDragging] = useState(false);
  const [isPinching, setIsPinching] = useState(false);
  const scale = normalizeScale(position.scale);

  positionRef.current = position;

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
      scale: normalizeScale(positionRef.current.scale),
    });
  }

  function applyScale(nextScale: number) {
    onMove(id, {
      ...positionRef.current,
      scale: normalizeScale(nextScale),
    });
  }

  function applyPinch(nextScale: number, element: HTMLDivElement | null) {
    const midpoint = pointerMidpoint(pointers.current);
    const container = containerRef.current;
    const scale = normalizeScale(nextScale);
    if (midpoint == null || container == null || element == null) {
      onMove(id, { ...positionRef.current, scale });
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const itemRect = element.getBoundingClientRect();
    const halfWidth = itemRect.width / 2;
    const halfHeight = itemRect.height / 2;
    const centerX = clamp(
      midpoint.x - containerRect.left,
      halfWidth,
      containerRect.width - halfWidth,
    );
    const centerY = clamp(
      midpoint.y - containerRect.top,
      halfHeight,
      containerRect.height - halfHeight,
    );

    onMove(id, {
      x: centerX / containerRect.width,
      y: centerY,
      scale,
    });
  }

  function pinchScale() {
    if (pinch.current == null) return positionRef.current.scale;
    if (pinch.current.startDistance < MIN_PINCH_DISTANCE) {
      return positionRef.current.scale;
    }
    return (
      pinch.current.startScale *
      (pointerDistance(pointers.current) / pinch.current.startDistance)
    );
  }

  function beginPinch() {
    dragging.current = false;
    setIsDragging(false);
    pinch.current = {
      startDistance: pointerDistance(pointers.current),
      startScale: normalizeScale(positionRef.current.scale),
    };
    setIsPinching(true);
    applyPinch(positionRef.current.scale, hostRef.current);
  }

  function beginDrag(
    clientX: number,
    clientY: number,
    element: HTMLDivElement,
    pointerId: number,
  ) {
    activeStickerId = id;
    startDragging(clientX, clientY, element);
    onBringToFront(id);
    triggerHaptic();
    element.setPointerCapture(pointerId);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (activeStickerId != null && activeStickerId !== id) return;

    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    pointerStart.current = { x: event.clientX, y: event.clientY };
    lastPointer.current = { x: event.clientX, y: event.clientY };
    longPressActivated.current = false;

    if (!editing) {
      if (pointers.current.size > 1) {
        clearLongPress();
        return;
      }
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

    if (pointers.current.size >= 2) {
      event.currentTarget.setPointerCapture(event.pointerId);
      onBringToFront(id);
      beginPinch();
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
    if (pointers.current.has(event.pointerId)) {
      pointers.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
    }
    if (pinch.current != null && pointers.current.size >= 2) {
      applyPinch(pinchScale(), event.currentTarget);
      return;
    }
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

  function finishPointer(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    clearLongPress();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (pointers.current.size >= 2) return;

    pinch.current = null;
    setIsPinching(false);

    if (pointers.current.size === 1 && editing) {
      const remaining = [...pointers.current.values()][0];
      startDragging(remaining.x, remaining.y, event.currentTarget);
      return;
    }

    dragging.current = false;
    setIsDragging(false);
    if (activeStickerId === id) activeStickerId = null;
  }

  useEffect(() => {
    if (!isDragging && !isPinching) return;

    function onWindowPointerDown(event: globalThis.PointerEvent) {
      if (activeStickerId !== id) return;
      if (pointers.current.has(event.pointerId)) return;
      pointers.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      if (pointers.current.size >= 2) beginPinch();
    }

    function onWindowPointerMove(event: globalThis.PointerEvent) {
      if (activeStickerId !== id) return;
      if (!pointers.current.has(event.pointerId)) return;
      pointers.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      if (pinch.current == null || pointers.current.size < 2) return;
      applyPinch(pinchScale(), hostRef.current);
    }

    function onWindowPointerUp(event: globalThis.PointerEvent) {
      if (activeStickerId !== id) return;
      if (!pointers.current.has(event.pointerId)) return;
      pointers.current.delete(event.pointerId);
      if (pointers.current.size >= 2) return;
      pinch.current = null;
      setIsPinching(false);
      if (pointers.current.size === 1 && hostRef.current != null) {
        const remaining = [...pointers.current.values()][0];
        startDragging(remaining.x, remaining.y, hostRef.current);
        return;
      }
      dragging.current = false;
      setIsDragging(false);
      if (activeStickerId === id) activeStickerId = null;
    }

    window.addEventListener('pointerdown', onWindowPointerDown);
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    return () => {
      window.removeEventListener('pointerdown', onWindowPointerDown);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
    };
  }, [id, isDragging, isPinching]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!editing) return;
    if (event.key === '+' || event.key === '=' || event.key === 'Add') {
      event.preventDefault();
      onBringToFront(id);
      applyScale(scale + KEYBOARD_SCALE_STEP);
      return;
    }
    if (event.key === '-' || event.key === '_' || event.key === 'Subtract') {
      event.preventDefault();
      onBringToFront(id);
      applyScale(scale - KEYBOARD_SCALE_STEP);
      return;
    }
    const changes: Partial<Record<typeof event.key, StickerPosition>> = {
      ArrowLeft: { x: position.x - KEYBOARD_X_STEP, y: position.y, scale },
      ArrowRight: { x: position.x + KEYBOARD_X_STEP, y: position.y, scale },
      ArrowUp: { x: position.x, y: position.y - KEYBOARD_Y_STEP, scale },
      ArrowDown: { x: position.x, y: position.y + KEYBOARD_Y_STEP, scale },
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
      scale,
    });
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (!editing) return;
    event.preventDefault();
    onBringToFront(id);
    applyScale(scale + (event.deltaY < 0 ? WHEEL_SCALE_STEP : -WHEEL_SCALE_STEP));
  }

  const style = {
    '--sticker-x': position.x,
    '--sticker-y': `${position.y}px`,
    '--sticker-scale': scale,
    zIndex: isDragging || isPinching ? 100 : stackIndex,
  } as CSSProperties;

  return (
    <div
      ref={hostRef}
      className={[
        'movable-item',
        className,
        editing ? 'is-editing' : '',
        isDragging ? 'is-dragging' : '',
        isPinching ? 'is-pinching' : '',
      ].filter(Boolean).join(' ')}
      style={style}
      draggable={false}
      role={editing ? 'button' : undefined}
      tabIndex={editing ? 0 : -1}
      aria-label={
        editing
          ? `${label} 이동과 크기 조절. 드래그하거나 두 손가락으로 확대하세요.`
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
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onWheel={handleWheel}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}
