const MEMBRANE =
  'M0 0C-12 -20 -26 -36 -30 -56C-18 -78 -6 -98 2 -122C-6 -152 -24 -176 -52 -192C-60 -170 -78 -154 -108 -154C-104 -128 -116 -106 -146 -94C-128 -78 -122 -56 -136 -28C-108 -34 -84 -24 -66 8C-44 14 -20 14 0 0Z';

/** A raised wing, drawn back from the shoulder at the origin. */
export default function DragonWing() {
  return (
    <g className="dragon-wing">
      <path d={MEMBRANE} className="dragon-halo" />
      <path d={MEMBRANE} className="dragon-membrane" />
      <path
        d="M2 -122C-30 -128 -70 -138 -108 -154M2 -122C-40 -112 -96 -98 -146 -94M2 -122C-36 -94 -92 -56 -136 -28M-30 -56C-46 -36 -58 -14 -66 8"
        className="dragon-rib"
      />
      <path
        d="M10 10C4 -16 -12 -38 -18 -56C-8 -76 4 -96 10 -120C8 -150 -16 -178 -52 -192C-26 -172 -8 -148 -4 -120C-12 -98 -26 -78 -38 -58C-34 -34 -24 -12 -18 12"
        className="dragon-arm"
      />
      <path d="M2 -128C4 -140 12 -148 24 -150C18 -142 16 -132 12 -122Z" className="dragon-horn" />
    </g>
  );
}
