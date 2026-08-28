const spokes = Array.from({ length: 8 }, (_, i) => (i * 360) / 8);

export default function SpinningWheel() {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-32 w-32">
        <svg
          viewBox="0 0 120 120"
          className="h-32 w-32"
          style={{ animation: "loom-spin 14s linear infinite" }}
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="52" fill="none" stroke="#6b4a34" strokeWidth="6" />
          <circle cx="60" cy="60" r="52" fill="none" stroke="#8a6142" strokeWidth="1.5" strokeDasharray="2 6" />
          {spokes.map((angle) => (
            <line
              key={angle}
              x1="60"
              y1="60"
              x2={60 + 52 * Math.cos((angle * Math.PI) / 180)}
              y2={60 + 52 * Math.sin((angle * Math.PI) / 180)}
              stroke="#6b4a34"
              strokeWidth="3"
            />
          ))}
          <circle cx="60" cy="60" r="9" fill="#4a3120" />
        </svg>

        <span
          className="absolute top-1/2 left-1/2 h-2 w-2 rounded-full bg-gold-500 shadow-[0_0_10px_4px_rgba(201,162,39,0.55)]"
          style={{ animation: "thread-travel 3.2s ease-in-out infinite" }}
        />
      </div>

      <div className="mt-1 h-10 w-3 rounded-full bg-gradient-to-b from-wood-500 to-wood-700" />
      <div className="h-2 w-16 rounded-full bg-gradient-to-b from-wood-500 to-wood-700" />

      <p className="mt-3 max-w-[120px] text-center text-xs italic leading-snug text-charcoal-soft">
        The wheel turns…
        <br />
        new threads are woven.
      </p>
    </div>
  );
}
