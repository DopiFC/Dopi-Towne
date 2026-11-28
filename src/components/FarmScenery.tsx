import React from 'react';

interface FarmSceneryProps {
  variant?: 'auth' | 'hud';
}

/**
 * Pure GPU-accelerated Hay Day style scenic sky, drifting clouds, rolling hills,
 * red barn, grain silo, and spinning wooden windmill.
 * Wrapped in React.memo() with zero dynamic props so it NEVER re-renders on the
 * 1-second game loop timer.
 */
export const FarmScenery: React.FC<FarmSceneryProps> = React.memo(
  ({ variant = 'hud' }) => {
    if (variant === 'auth') {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
          style={{
            background:
              'linear-gradient(180deg, #6ec6f5 0%, #bfe9ff 52%, #e8f8ff 78%, #8fd669 78%, #6dbd45 100%)',
          }}
        >
          {/* Warm Sun */}
          <div className="absolute top-6 right-10 sm:top-10 sm:right-20 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-b from-[#fff7ae] to-[#facc15] shadow-[0_0_45px_rgba(250,204,21,0.65)]" />

          {/* GPU Drifting SVG Cloud 1 */}
          <div className="absolute top-8 left-[6%] w-36 sm:w-48 opacity-95 animate-cloud-drift-slow">
            <svg viewBox="0 0 200 70" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="70" cy="44" rx="52" ry="18" fill="#FFFFFF" />
              <ellipse cx="105" cy="34" rx="38" ry="22" fill="#FFFFFF" />
              <ellipse cx="142" cy="45" rx="36" ry="16" fill="#FFFFFF" />
              <ellipse cx="48" cy="40" rx="28" ry="16" fill="#FFFFFF" />
            </svg>
          </div>

          {/* GPU Drifting SVG Cloud 2 */}
          <div className="absolute top-16 left-[48%] w-32 sm:w-44 opacity-85 animate-cloud-drift-medium">
            <svg viewBox="0 0 180 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="64" cy="40" rx="44" ry="15" fill="#FFFFFF" />
              <ellipse cx="96" cy="30" rx="32" ry="19" fill="#FFFFFF" />
              <ellipse cx="128" cy="41" rx="30" ry="14" fill="#FFFFFF" />
            </svg>
          </div>

          {/* GPU Drifting SVG Cloud 3 */}
          <div className="absolute top-28 left-[22%] w-28 sm:w-36 opacity-75 animate-cloud-drift-SlowAlt hidden sm:block">
            <svg viewBox="0 0 160 56" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="58" cy="36" rx="38" ry="13" fill="#FFFFFF" />
              <ellipse cx="88" cy="28" rx="28" ry="16" fill="#FFFFFF" />
              <ellipse cx="116" cy="37" rx="26" ry="12" fill="#FFFFFF" />
            </svg>
          </div>

          {/* Rolling Grass Hills + Red Barn + Grain Silo + Spinning Windmill at bottom */}
          <div className="absolute inset-x-0 bottom-0 h-56 sm:h-72">
            <svg
              viewBox="0 0 1440 320"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              {/* Distant Back Hill */}
              <path
                d="M0 175C220 110 460 125 720 168C980 210 1210 118 1440 145V320H0V175Z"
                fill="#88d45e"
              />
              {/* Mid Rolling Hill */}
              <path
                d="M0 215C310 155 620 180 940 210C1160 230 1320 185 1440 195V320H0V215Z"
                fill="#68b83e"
              />
              {/* Foreground Meadow Strip */}
              <path
                d="M0 258C420 228 880 242 1440 250V320H0V258Z"
                fill="#529e2b"
              />
            </svg>

            {/* Left Farm Cluster: Grain Silo + Red Barn + Wooden Fence */}
            <div className="absolute left-3 sm:left-12 bottom-12 sm:bottom-16 w-44 sm:w-64">
              <svg viewBox="0 0 260 170" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Grain Silo */}
                <rect
                  x="18"
                  y="46"
                  width="36"
                  height="96"
                  rx="4"
                  fill="#fde68a"
                  stroke="#78350f"
                  strokeWidth="3"
                />
                <path
                  d="M16 48C16 30 56 30 56 48H16Z"
                  fill="#dc2626"
                  stroke="#7f1d1d"
                  strokeWidth="3"
                />
                <line x1="18" y1="72" x2="54" y2="72" stroke="#b45309" strokeWidth="2.5" />
                <line x1="18" y1="98" x2="54" y2="98" stroke="#b45309" strokeWidth="2.5" />
                <line x1="18" y1="122" x2="54" y2="122" stroke="#b45309" strokeWidth="2.5" />

                {/* Classic Hay Day Red Barn */}
                <path
                  d="M52 74L114 34L176 74V142H52V74Z"
                  fill="#dc2626"
                  stroke="#591c0b"
                  strokeWidth="3.5"
                />
                {/* Gambrel Barn Roof Rim */}
                <path
                  d="M44 77L80 46L114 30L148 46L184 77"
                  stroke="#fff7e6"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M44 77L80 46L114 30L148 46L184 77"
                  stroke="#591c0b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Hayloft Window */}
                <rect
                  x="101"
                  y="54"
                  width="26"
                  height="22"
                  rx="3"
                  fill="#fef3c7"
                  stroke="#591c0b"
                  strokeWidth="2.5"
                />
                <path d="M101 54L127 76M127 54L101 76" stroke="#78350f" strokeWidth="2" />
                {/* Barn Double Doors with X Bracing */}
                <rect
                  x="88"
                  y="92"
                  width="52"
                  height="50"
                  rx="3"
                  fill="#991b1b"
                  stroke="#fff7e6"
                  strokeWidth="3"
                />
                <line x1="114" y1="92" x2="114" y2="142" stroke="#fff7e6" strokeWidth="2.5" />
                <path
                  d="M88 92L114 142M114 92L88 142M114 92L140 142M140 92L114 142"
                  stroke="#fff7e6"
                  strokeWidth="2"
                />
                {/* Wooden Fence Posts */}
                <rect x="184" y="114" width="7" height="28" rx="2" fill="#b87a43" stroke="#593211" strokeWidth="2" />
                <rect x="210" y="114" width="7" height="28" rx="2" fill="#b87a43" stroke="#593211" strokeWidth="2" />
                <rect x="236" y="114" width="7" height="28" rx="2" fill="#b87a43" stroke="#593211" strokeWidth="2" />
                <rect x="180" y="120" width="66" height="5" rx="2" fill="#d69e66" stroke="#593211" strokeWidth="1.5" />
                <rect x="180" y="131" width="66" height="5" rx="2" fill="#d69e66" stroke="#593211" strokeWidth="1.5" />
              </svg>
            </div>

            {/* Right Wooden Windmill with GPU Spinning Blades */}
            <div className="absolute right-4 sm:right-16 bottom-12 sm:bottom-16 w-36 h-48 sm:w-44 sm:h-56">
              {/* Windmill Tower */}
              <svg
                viewBox="0 0 140 190"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full"
              >
                <path
                  d="M48 64L92 64L104 176H36L48 64Z"
                  fill="#b87a43"
                  stroke="#593211"
                  strokeWidth="3.5"
                />
                <path
                  d="M42 66C42 44 98 44 98 66H42Z"
                  fill="#991b1b"
                  stroke="#451a03"
                  strokeWidth="3"
                />
                <line x1="45" y1="95" x2="95" y2="95" stroke="#593211" strokeWidth="2.5" />
                <line x1="41" y1="128" x2="99" y2="128" stroke="#593211" strokeWidth="2.5" />
                <rect
                  x="59"
                  y="142"
                  width="22"
                  height="34"
                  rx="11"
                  fill="#593211"
                  stroke="#fde68a"
                  strokeWidth="2"
                />
              </svg>

              {/* Spinning SVG Windmill Blades centered on hub */}
              <div className="absolute top-[11%] left-1/2 -translate-x-1/2 w-32 h-32 sm:w-36 sm:h-36 animate-windmill-spin">
                <svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Vertical & Horizontal Wooden Spars */}
                  <line x1="70" y1="6" x2="70" y2="134" stroke="#593211" strokeWidth="4" strokeLinecap="round" />
                  <line x1="6" y1="70" x2="134" y2="70" stroke="#593211" strokeWidth="4" strokeLinecap="round" />
                  {/* 4 Canvas Sails */}
                  <rect x="72" y="10" width="16" height="44" rx="3" fill="#fff7e6" stroke="#925826" strokeWidth="2.5" />
                  <rect x="52" y="86" width="16" height="44" rx="3" fill="#fff7e6" stroke="#925826" strokeWidth="2.5" />
                  <rect x="86" y="72" width="44" height="16" rx="3" fill="#fff7e6" stroke="#925826" strokeWidth="2.5" />
                  <rect x="10" y="52" width="44" height="16" rx="3" fill="#fff7e6" stroke="#925826" strokeWidth="2.5" />
                  {/* Center Brass Hub */}
                  <circle cx="70" cy="70" r="8" fill="#fbbf24" stroke="#451a03" strokeWidth="3" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Compact Top In-Game Scenic Strip (variant === 'hud')
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative w-full h-16 sm:h-20 overflow-hidden select-none border-b-2 border-[#7ac143]"
        style={{
          background:
            'linear-gradient(180deg, #74c9f7 0%, #bce7ff 62%, #dff4ff 100%)',
        }}
      >
        {/* Warm Sun */}
        <div className="absolute top-2 right-8 sm:right-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#fff7ae] to-[#facc15] shadow-[0_0_24px_rgba(250,204,21,0.55)]" />

        {/* GPU Drifting Clouds */}
        <div className="absolute top-2 left-[10%] w-24 sm:w-32 opacity-90 animate-cloud-drift-slow">
          <svg viewBox="0 0 180 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="64" cy="40" rx="44" ry="15" fill="#FFFFFF" />
            <ellipse cx="96" cy="30" rx="32" ry="19" fill="#FFFFFF" />
            <ellipse cx="128" cy="41" rx="30" ry="14" fill="#FFFFFF" />
          </svg>
        </div>
        <div className="absolute top-3 left-[55%] w-20 sm:w-28 opacity-85 animate-cloud-drift-medium">
          <svg viewBox="0 0 160 56" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="58" cy="36" rx="38" ry="13" fill="#FFFFFF" />
            <ellipse cx="88" cy="28" rx="28" ry="16" fill="#FFFFFF" />
            <ellipse cx="116" cy="37" rx="26" ry="12" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Rolling Green Meadow Hills */}
        <svg
          viewBox="0 0 1440 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full h-10 sm:h-12"
        >
          <path
            d="M0 45C240 12 520 22 820 50C1080 72 1290 25 1440 36V90H0V45Z"
            fill="#88d45e"
          />
          <path
            d="M0 64C360 36 740 48 1120 68C1280 76 1380 58 1440 62V90H0V64Z"
            fill="#68b83e"
          />
        </svg>

        {/* Left Mini Red Barn & Silo */}
        <div className="hidden sm:block absolute left-8 bottom-1 w-20 h-14">
          <svg viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="14" y="34" width="20" height="58" rx="3" fill="#fde68a" stroke="#78350f" strokeWidth="2.5" />
            <path d="M13 36C13 24 35 24 35 36H13Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
            <path d="M36 48L76 22L116 48V92H36V48Z" fill="#dc2626" stroke="#591c0b" strokeWidth="3" />
            <path d="M31 50L76 20L121 50" stroke="#fff7e6" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="62" y="60" width="28" height="32" rx="2" fill="#991b1b" stroke="#fff7e6" strokeWidth="2" />
          </svg>
        </div>

        {/* Right Mini Spinning Windmill */}
        <div className="absolute right-24 sm:right-40 bottom-1 w-14 h-16">
          <svg viewBox="0 0 80 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <path d="M28 36H52L58 96H22L28 36Z" fill="#b87a43" stroke="#593211" strokeWidth="2.5" />
            <path d="M25 38C25 25 55 25 55 38H25Z" fill="#991b1b" stroke="#451a03" strokeWidth="2.5" />
          </svg>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-12 animate-windmill-spin">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <line x1="50" y1="6" x2="50" y2="94" stroke="#593211" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="6" y1="50" x2="94" y2="50" stroke="#593211" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="52" y="10" width="11" height="28" rx="2" fill="#fff7e6" stroke="#925826" strokeWidth="2" />
              <rect x="37" y="62" width="11" height="28" rx="2" fill="#fff7e6" stroke="#925826" strokeWidth="2" />
              <rect x="62" y="52" width="28" height="11" rx="2" fill="#fff7e6" stroke="#925826" strokeWidth="2" />
              <rect x="10" y="37" width="28" height="11" rx="2" fill="#fff7e6" stroke="#925826" strokeWidth="2" />
              <circle cx="50" cy="50" r="5.5" fill="#fbbf24" stroke="#451a03" strokeWidth="2.5" />
            </svg>
          </div>
        </div>
      </div>
    );
  }
);

FarmScenery.displayName = 'FarmScenery';
