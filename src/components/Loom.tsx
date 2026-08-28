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

const warpThreads = Array.from({ length: 24 }, (_, i) => ({
  x: 14 + i * 26,
  color: threadPalette[i % threadPalette.length],
}));

export default function Loom() {
  return (
    <div className="relative">
      <div className="rounded-[28px] bg-gradient-to-b from-wood-300 via-wood-500 to-wood-700 p-3 shadow-2xl">
        <div className="relative overflow-hidden rounded-[18px] ring-1 ring-black/10">
          <svg
            viewBox="0 0 640 460"
            className="block h-auto w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="loom-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fdf6e8" />
                <stop offset="55%" stopColor="#f6ead8" />
                <stop offset="100%" stopColor="#eadfca" />
              </linearGradient>
              <radialGradient id="loom-sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff3c4" />
                <stop offset="60%" stopColor="#e9c869" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#e9c869" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="loom-trunk" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#4a3120" />
                <stop offset="100%" stopColor="#6a4b80" />
              </linearGradient>
              <linearGradient id="loom-water" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#cfe4ee" />
                <stop offset="100%" stopColor="#6ea3bf" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="640" height="460" fill="url(#loom-sky)" />

            {warpThreads.map((t) => (
              <line
                key={t.x}
                x1={t.x}
                y1="0"
                x2={t.x}
                y2="460"
                stroke={t.color}
                strokeWidth="2"
                opacity="0.25"
              />
            ))}

            <circle cx="460" cy="120" r="95" fill="url(#loom-sun)" />
            <circle cx="460" cy="120" r="42" fill="#fbe7a1" opacity="0.85" />

            <ellipse cx="140" cy="365" rx="230" ry="95" fill="#b7c9ab" opacity="0.5" />
            <ellipse cx="490" cy="385" rx="260" ry="100" fill="#8ba178" opacity="0.4" />

            <path
              d="M300,150 C 312,220 258,262 280,322 C 296,362 322,402 310,460 L 350,460 C 362,402 336,362 320,322 C 300,262 352,220 340,150 Z"
              fill="url(#loom-water)"
              opacity="0.85"
            />

            <path d="M320,402 C 298,418 268,412 244,432" stroke="#5a3d28" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M320,402 C 336,420 366,414 393,434" stroke="#5a3d28" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M320,402 C 318,422 322,436 317,452" stroke="#5a3d28" strokeWidth="4" fill="none" strokeLinecap="round" />

            <path
              d="M308,402 C 300,340 306,258 316,188 C 320,168 318,148 322,128"
              stroke="url(#loom-trunk)"
              strokeWidth="14"
              fill="none"
              strokeLinecap="round"
            />
            <path d="M322,188 C 298,168 268,158 238,138" stroke="url(#loom-trunk)" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M320,158 C 346,138 376,128 406,113" stroke="url(#loom-trunk)" strokeWidth="7" fill="none" strokeLinecap="round" />

            <circle cx="320" cy="120" r="72" fill="#8ba178" opacity="0.85" />
            <circle cx="248" cy="150" r="50" fill="#b7c9ab" opacity="0.8" />
            <circle cx="392" cy="150" r="50" fill="#b7c9ab" opacity="0.8" />
            <circle cx="298" cy="88" r="42" fill="#dcafa8" opacity="0.6" />
            <circle cx="362" cy="98" r="34" fill="#c3b6da" opacity="0.55" />

            <g opacity="0.9">
              <circle cx="205" cy="362" r="6" fill="#c2837c" />
              <circle cx="222" cy="370" r="5" fill="#e9c869" />
              <circle cx="422" cy="372" r="6" fill="#c2837c" />
              <circle cx="442" cy="362" r="5" fill="#8f7fb8" />
              <circle cx="178" cy="340" r="5" fill="#e9c869" />
              <circle cx="452" cy="340" r="5" fill="#a8b98e" />
            </g>

            <path d="M175,182 q10,-10 20,0 q10,-10 20,0" stroke="#6a4b80" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M438,202 q8,-8 16,0 q8,-8 16,0" stroke="#4f7f99" strokeWidth="3" fill="none" strokeLinecap="round" />

            <g transform="translate(232,302)">
              <ellipse cx="-4" cy="0" rx="5" ry="8" fill="#c2837c" opacity="0.85" />
              <ellipse cx="4" cy="0" rx="5" ry="8" fill="#e9c869" opacity="0.85" />
            </g>
            <g transform="translate(408,322)">
              <ellipse cx="-4" cy="0" rx="5" ry="8" fill="#8f7fb8" opacity="0.85" />
              <ellipse cx="4" cy="0" rx="5" ry="8" fill="#c2837c" opacity="0.85" />
            </g>

            {warpThreads.map((t) => (
              <line
                key={`fringe-${t.x}`}
                x1={t.x}
                y1="440"
                x2={t.x}
                y2="460"
                stroke={t.color}
                strokeWidth="2.5"
                opacity="0.85"
              />
            ))}
          </svg>
        </div>
      </div>

      <div className="absolute -top-3 left-8 h-6 w-6 rounded-full bg-gradient-to-br from-wood-300 to-wood-700 shadow" />
      <div className="absolute -top-3 right-8 h-6 w-6 rounded-full bg-gradient-to-br from-wood-300 to-wood-700 shadow" />
      <div className="absolute -bottom-3 left-8 h-5 w-5 rounded-full bg-gradient-to-br from-wood-300 to-wood-700 shadow" />
      <div className="absolute -bottom-3 right-8 h-5 w-5 rounded-full bg-gradient-to-br from-wood-300 to-wood-700 shadow" />
    </div>
  );
}
