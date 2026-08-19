import stampImage from './stamp.png';

export function StampIllustration({ className }: { className?: string }) {
  return (
    <img
      src={stampImage}
      className={className ?? 'contract-sign-stamp'}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
