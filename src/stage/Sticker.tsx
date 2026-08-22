import type { CSSProperties } from 'react';
import './Sticker.css';

type StickerProps = {
  src: string;
  className?: string;
  rotate?: number;
};

export function Sticker({ src, className, rotate = 0 }: StickerProps) {
  const style = {
    '--sticker-rotate': `${rotate}deg`,
  } as CSSProperties;

  return (
    <img
      src={src}
      className={['sticker', className].filter(Boolean).join(' ')}
      style={style}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
