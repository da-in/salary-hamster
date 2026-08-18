type HamsterProps = {
  working?: boolean;
};

export function Hamster({ working = false }: HamsterProps) {
  return (
    <svg
      className={working ? 'hamster is-working' : 'hamster'}
      viewBox="0 0 180 190"
      aria-hidden="true"
      role="img"
    >
      <title>월급받는 햄사원</title>
      <defs>
        <filter id="doodle-ink" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.032"
            numOctaves="2"
            seed="4"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <g
        filter="url(#doodle-ink)"
        fill="none"
        stroke="#1a1a1a"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M58 78c-16-26 6-38 22-16" />
        <path d="M122 76c16-26-6-38-22-16" />
        <path d="M42 96c-2-34 22-54 49-54 30 1 50 22 48 54-1 28-20 46-49 46-30 0-49-18-48-46z" />
        <path d="M74 140c-16 6-24 22-8 32 20 10 44 8 52-4 7-12-6-24-20-26" />
        <path d="M76 156c-12 8-16 16-7 18" />
        <path d="M108 156c12 8 16 16 7 18" />
      </g>
      <circle cx="74" cy="98" r="4.2" fill="#1a1a1a" />
      <circle cx="108" cy="96" r="4.2" fill="#1a1a1a" />
      <path
        d="M87 110h7"
        fill="none"
        stroke="#1a1a1a"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M84 118c3 5 6 5 8 0 3 5 6 5 8 0"
        fill="none"
        stroke="#1a1a1a"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
