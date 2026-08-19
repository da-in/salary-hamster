type IllustrationProps = {
  src: string;
  className?: string;
};

export function Illustration({ src, className }: IllustrationProps) {
  return (
    <img
      src={src}
      className={className}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
