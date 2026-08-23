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
    '--sticker-src': `url("${src}")`,
  } as CSSProperties;

  return (
    <span
      className={['sticker', className].filter(Boolean).join(' ')}
      style={style}
    >
      <img
        src={src}
        className="sticker-art"
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <span className="sticker-holo" aria-hidden="true" />
    </span>
  );
}
