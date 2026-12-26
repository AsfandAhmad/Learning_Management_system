const SKULL =
  'M-12 -12C-6 -26 8 -34 24 -34C36 -34 44 -29 50 -23C60 -21 70 -19 80 -20C86 -26 94 -24 98 -17C106 -12 111 -4 109 6C108 9 105 9 102 6C92 2 84 8 74 7C62 6 50 10 40 14C32 22 18 28 2 24C-10 20 -16 4 -12 -12Z';

/** The neck joins at the origin; the snout points right. `jaw` is how far the mouth opens, in degrees. */
export default function DragonHead({ jaw = 6 }) {
  return (
    <>
      <path d={SKULL} className="dragon-halo" />
      <path d="M2 -20C-14 -40 -40 -50 -70 -46C-46 -40 -30 -28 -14 -8Z" className="dragon-horn dragon-far" />
      <path
        d="M-2 6C-18 0 -30 -2 -46 -8C-40 4 -42 10 -50 18C-38 18 -30 24 -32 34C-20 26 -8 26 6 24Z"
        className="dragon-membrane"
      />
      <path d="M0 10L-46 -8M0 14L-50 18M2 18L-32 34" className="dragon-line" />

      <g transform={`rotate(${jaw} 26 12)`}>
        <path d="M26 0L102 -6L90 14L30 20Z" className="dragon-mouth" />
        <path
          d="M22 8C44 14 66 14 90 8C98 8 100 14 94 18C86 22 82 24 78 34C74 26 68 25 58 27C40 32 20 30 8 20Z"
          className="dragon-skin"
        />
        <path d="M86 10L90 0L95 10ZM74 12L77 4L82 12Z" className="dragon-tooth" />
      </g>

      <path d={SKULL} className="dragon-skin" />
      <path d="M98 5L95 16L90 4ZM84 6L81 14L77 7ZM70 7L67 13L63 7Z" className="dragon-tooth" />
      <path d="M8 -28C-4 -50 -34 -66 -74 -64C-46 -54 -30 -40 -12 -14C-6 -16 4 -20 8 -28Z" className="dragon-horn" />
      <path d="M-3 -34C-8 -32 -12 -30 -15 -26M-17 -46C-22 -44 -25 -42 -28 -38M-34 -55C-38 -54 -41 -52 -43 -49" className="dragon-line" />

      <g className="dragon-blink">
        <path d="M24 -11C32 -24 48 -23 57 -10C49 -2 34 -1 24 -11Z" className="dragon-eye" />
        <path d="M43 -18C46 -13 46 -9 43 -5C40 -9 40 -13 43 -18Z" className="dragon-pupil" />
        <circle cx="38" cy="-14" r="2.2" className="dragon-tooth" />
      </g>
      <path d="M14 -20C26 -31 46 -27 60 -12C46 -20 32 -20 20 -13Z" className="dragon-horn" />
      <path d="M96 -12C101 -14 104 -10 102 -7" className="dragon-line dragon-glow" />
      <path d="M64 -11C73 -12 80 -11 86 -8M4 0C10 4 12 10 10 16" className="dragon-line" />
    </>
  );
}
