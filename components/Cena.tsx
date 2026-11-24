// Fundo da interface: paisagem ao entardecer vista de uma sala envidraçada, desenhada em SVG.
export function Cena() {
  return (
    <>
      <div className="gl-scene" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="glSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3a3a4a" />
              <stop offset=".35" stopColor="#6c5f66" />
              <stop offset=".55" stopColor="#c79a74" />
              <stop offset=".62" stopColor="#e2b58a" />
              <stop offset="1" stopColor="#8a6a55" />
            </linearGradient>
            <linearGradient id="glFloor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4a3a30" />
              <stop offset="1" stopColor="#1c1512" />
            </linearGradient>
            <radialGradient id="glSun" cx=".5" cy=".5" r=".5">
              <stop offset="0" stopColor="#ffe2b0" stopOpacity=".9" />
              <stop offset="1" stopColor="#ffe2b0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="glMtn1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6f6a78" />
              <stop offset="1" stopColor="#8f7d78" />
            </linearGradient>
            <linearGradient id="glMtn2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4c4652" />
              <stop offset="1" stopColor="#6b5a55" />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#glSky)" />
          <circle cx="980" cy="470" r="260" fill="url(#glSun)" />
          <path d="M0 520 L140 470 L260 500 L420 440 L560 490 L700 450 L860 500 L1020 455 L1180 495 L1320 450 L1460 490 L1600 470 L1600 600 L0 600Z" fill="url(#glMtn1)" opacity=".85" />
          <path d="M0 560 L180 520 L330 555 L520 510 L690 560 L880 525 L1060 565 L1240 520 L1420 560 L1600 530 L1600 640 L0 640Z" fill="url(#glMtn2)" />
          <rect y="600" width="1600" height="300" fill="url(#glFloor)" />
          <g fill="#1d1714" opacity=".9">
            <rect x="0" y="0" width="1600" height="34" />
            <rect x="0" y="590" width="1600" height="14" />
            <rect x="290" y="0" width="16" height="600" />
            <rect x="640" y="0" width="16" height="600" />
            <rect x="990" y="0" width="16" height="600" />
            <rect x="1330" y="0" width="16" height="600" />
          </g>
          <ellipse cx="800" cy="740" rx="260" ry="46" fill="#3a2a22" opacity=".9" />
          <rect x="120" y="640" width="300" height="90" rx="30" fill="#b9a594" opacity=".55" />
          <rect x="1200" y="620" width="360" height="120" rx="36" fill="#c9b8a6" opacity=".5" />
          <g fill="#2f4a2a" opacity=".7">
            <ellipse cx="1530" cy="520" rx="70" ry="120" />
            <ellipse cx="1480" cy="600" rx="50" ry="80" />
          </g>
        </svg>
      </div>
      <div className="gl-orb o1" />
      <div className="gl-orb o2" />
    </>
  );
}
