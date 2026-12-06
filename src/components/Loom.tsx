const threadPalette = [
  "#7c5a92", // plum
  "#8ba178", // sage
  "#c2837c", // rose
  "#c9a227", // gold
  "#6ea3bf", // sky
  "#b06f4f", // clay
  "#7c8f5c", // moss
  "#8f7fb8", // lavender
];

const warpThreads = Array.from({ length: 32 }, (_, i) => ({
  x: 10 + i * 19,
  color: threadPalette[i % threadPalette.length],
}));

export default function Loom() {
  return (
    <div className="relative w-full">
      {/* Outer wooden frame */}
      <div className="relative mx-auto max-w-2xl rounded-3xl bg-gradient-to-b from-amber-700 via-amber-800 to-amber-900 p-6 shadow-2xl">
        {/* Frame border decoration */}
        <div className="absolute inset-0 rounded-3xl border-8 border-amber-600 opacity-30" />
        
        {/* Inner loom area */}
        <div className="relative overflow-hidden rounded-2xl ring-1 ring-black/20 shadow-inner">
          <svg
            viewBox="0 0 640 500"
            className="block h-auto w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              {/* Sky gradient */}
              <linearGradient id="loom-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fefae8" />
                <stop offset="40%" stopColor="#f9f0dc" />
                <stop offset="100%" stopColor="#ede5d0" />
              </linearGradient>

              {/* Sun */}
              <radialGradient id="loom-sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef9e7" />
                <stop offset="40%" stopColor="#f4e4b8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#e8d794" stopOpacity="0.3" />
              </radialGradient>

              {/* Tree trunk */}
              <linearGradient id="loom-trunk" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#5a4432" />
                <stop offset="50%" stopColor="#6b5540" />
                <stop offset="100%" stopColor="#4a3620" />
              </linearGradient>

              {/* Water/Stream */}
              <linearGradient id="loom-water" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c4d9e8" />
                <stop offset="50%" stopColor="#8bb5d4" />
                <stop offset="100%" stopColor="#6a9ec0" />
              </linearGradient>

              {/* Foliage shadow */}
              <radialGradient id="foliage-shadow" cx="50%" cy="30%" r="60%">
                <stop offset="0%" stopColor="#a8d4a3" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#7ab874" stopOpacity="0.2" />
              </radialGradient>
            </defs>

            {/* Sky background */}
            <rect x="0" y="0" width="640" height="500" fill="url(#loom-sky)" />

            {/* Warp threads (vertical) - more visible */}
            {warpThreads.map((t) => (
              <line
                key={t.x}
                x1={t.x}
                y1="20"
                x2={t.x}
                y2="480"
                stroke={t.color}
                strokeWidth="2.5"
                opacity="0.3"
              />
            ))}

            {/* Sun */}
            <circle cx="500" cy="100" r="110" fill="url(#loom-sun)" />
            <circle cx="500" cy="100" r="55" fill="#fef4c8" opacity="0.9" />

            {/* Background foliage layers */}
            <ellipse cx="140" cy="400" rx="260" ry="110" fill="#b7c9ab" opacity="0.4" />
            <ellipse cx="500" cy="420" rx="280" ry="120" fill="#8ba178" opacity="0.35" />

            {/* Stream/Water */}
            <path
              d="M310,180 Q 300,240 310,300 Q 320,360 300,440"
              fill="url(#loom-water)"
              opacity="0.7"
              strokeWidth="0"
            />
            <path
              d="M340,200 Q 335,260 340,320 Q 345,380 325,460"
              fill="url(#loom-water)"
              opacity="0.5"
              strokeWidth="0"
            />

            {/* Tree roots */}
            <path d="M320,420 C 295,435 265,428 240,448" stroke="#5a4432" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M320,420 C 340,435 370,428 395,448" stroke="#5a4432" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M320,420 C 318,440 322,452 315,468" stroke="#5a4432" strokeWidth="4" fill="none" strokeLinecap="round" />

            {/* Main tree trunk */}
            <path
              d="M310,420 C 308,350 305,280 310,210 C 312,160 315,110 320,60"
              stroke="url(#loom-trunk)"
              strokeWidth="16"
              fill="none"
              strokeLinecap="round"
            />

            {/* Main branches */}
            <path d="M320,160 C 290,135 260,115 230,95" stroke="url(#loom-trunk)" strokeWidth="8" fill="none" strokeLinecap="round" />
            <path d="M320,160 C 350,135 380,115 410,95" stroke="url(#loom-trunk)" strokeWidth="8" fill="none" strokeLinecap="round" />
            <path d="M315,240 C 285,220 250,200 220,180" stroke="url(#loom-trunk)" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M325,240 C 355,220 390,200 420,180" stroke="url(#loom-trunk)" strokeWidth="6" fill="none" strokeLinecap="round" />

            {/* Foliage canopy - central */}
            <circle cx="320" cy="130" r="85" fill="#8ba178" opacity="0.9" />
            <circle cx="320" cy="140" r="78" fill="url(#foliage-shadow)" />

            {/* Left branch foliage */}
            <circle cx="230" cy="90" r="65" fill="#b7c9ab" opacity="0.85" />
            <circle cx="260" cy="110" r="55" fill="#a8d4a3" opacity="0.75" />

            {/* Right branch foliage */}
            <circle cx="410" cy="90" r="65" fill="#b7c9ab" opacity="0.85" />
            <circle cx="380" cy="110" r="55" fill="#a8d4a3" opacity="0.75" />

            {/* Additional foliage layers for depth */}
            <circle cx="300" cy="80" r="45" fill="#c9e4a8" opacity="0.6" />
            <circle cx="340" cy="75" r="40" fill="#c9e4a8" opacity="0.6" />

            {/* Flowers and decorative elements */}
            <g opacity="0.95">
              {/* Flower blooms */}
              <circle cx="210" cy="110" r="8" fill="#dcafa8" />
              <circle cx="430" cy="120" r="8" fill="#c3b6da" />
              <circle cx="280" cy="140" r="6" fill="#f0c4b1" />
              <circle cx="360" cy="135" r="6" fill="#e8d4f0" />
              
              {/* Accent dots */}
              <circle cx="240" cy="150" r="4" fill="#c2837c" />
              <circle cx="400" cy="160" r="4" fill="#8f7fb8" />
            </g>

            {/* Foreground flowers and berries */}
            <g opacity="0.9">
              <circle cx="190" cy="380" r="7" fill="#c2837c" />
              <circle cx="210" cy="395" r="6" fill="#e9c869" />
              <circle cx="430" cy="385" r="7" fill="#c2837c" />
              <circle cx="450" cy="375" r="6" fill="#8f7fb8" />
              <circle cx="160" cy="360" r="5" fill="#e9c869" />
              <circle cx="480" cy="360" r="5" fill="#a8b98e" />
              <circle cx="300" cy="390" r="4" fill="#c2837c" />
              <circle cx="340" cy="395" r="4" fill="#b7c9ab" />
            </g>

            {/* Vine details */}
            <path d="M170,220 q8,-10 16,2 q8,-12 16,0" stroke="#6a4b80" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
            <path d="M470,240 q8,-10 16,2 q8,-12 16,0" stroke="#4f7f99" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />

            {/* Thread fringe at bottom */}
            {warpThreads.map((t) => (
              <line
                key={`fringe-${t.x}`}
                x1={t.x}
                y1="468"
                x2={t.x}
                y2="488"
                stroke={t.color}
                strokeWidth="3"
                opacity="0.9"
              />
            ))}

            {/* Text overlay */}
            <g>
              <text
                x="320"
                y="490"
                textAnchor="middle"
                fontSize="13"
                fontFamily="serif"
                fill="#5a4432"
                opacity="0.6"
              >
                Every reflection becomes a thread.
              </text>
            </g>
          </svg>
        </div>

        {/* Wooden frame corner details */}
        <div className="absolute top-4 left-4 h-5 w-5 rounded-full bg-amber-700 shadow-md" />
        <div className="absolute top-4 right-4 h-5 w-5 rounded-full bg-amber-700 shadow-md" />
        <div className="absolute bottom-4 left-4 h-4 w-4 rounded-full bg-amber-800 shadow-md" />
        <div className="absolute bottom-4 right-4 h-4 w-4 rounded-full bg-amber-800 shadow-md" />

        {/* Spinning wheel attachment point */}
        <div className="absolute -right-8 bottom-12 h-12 w-12 rounded-full bg-amber-800 shadow-lg" />
      </div>
    </div>
  );
}
