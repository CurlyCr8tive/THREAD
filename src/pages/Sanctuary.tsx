import Card from "../components/Card";

const stats = [
  { label: "Reflections this week", value: "7" },
  { label: "Concepts explored", value: "3" },
  { label: "Patterns confirmed", value: "2" },
  { label: "Learning path started", value: "1" },
];

export default function Sanctuary() {
  return (
    <div className="mx-auto max-w-3xl px-10 py-12">
      <header className="text-center">
        <h1 className="font-serif-display text-3xl text-plum-900">
          Your Sanctuary
        </h1>
        <p className="mt-2 text-[15px] text-charcoal-soft">
          Growth reflects reflection, learning, and care — not perfection.
        </p>
      </header>

      <Card className="mt-8 flex flex-col items-center py-10">
        <svg
          viewBox="0 0 220 220"
          className="h-52 w-52"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="110"
            cy="110"
            r="102"
            className="stroke-plum-100"
            strokeWidth="1.5"
            strokeDasharray="2 7"
          />
          <circle cx="34" cy="70" r="1.6" className="fill-plum-300" />
          <circle cx="34" cy="80" r="1.6" className="fill-plum-300" />
          <circle cx="34" cy="90" r="1.6" className="fill-plum-300" />
          <circle cx="186" cy="70" r="1.6" className="fill-plum-300" />
          <circle cx="186" cy="80" r="1.6" className="fill-plum-300" />
          <circle cx="186" cy="90" r="1.6" className="fill-plum-300" />

          {/* leaf + bloom clusters */}
          <circle cx="110" cy="55" r="17" className="fill-rose-300" opacity="0.55" />
          <circle cx="78" cy="70" r="13" className="fill-sage-300" opacity="0.7" />
          <circle cx="144" cy="70" r="13" className="fill-sage-300" opacity="0.7" />
          <circle cx="58" cy="94" r="10" className="fill-lavender-300" opacity="0.75" />
          <circle cx="164" cy="94" r="10" className="fill-rose-300" opacity="0.5" />
          <circle cx="110" cy="78" r="11" className="fill-sage-500" opacity="0.55" />

          {/* braided trunk — three strands woven together */}
          <path
            d="M104 90 C 122 106, 98 122, 116 138 C 128 150, 104 164, 112 178"
            className="stroke-plum-600"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M116 90 C 98 106, 122 122, 104 138 C 92 150, 116 164, 108 178"
            className="stroke-rose-500"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M110 90 C 112 108, 108 124, 111 140 C 113 154, 109 166, 110 178"
            className="stroke-sage-500"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.8"
          />

          {/* crochet flower medallion at the root */}
          <circle
            cx="110"
            cy="185"
            r="18"
            className="stroke-plum-300"
            strokeWidth="1.5"
            fill="none"
          />
          <circle
            cx="110"
            cy="185"
            r="12"
            className="stroke-plum-300"
            strokeWidth="1"
            strokeDasharray="1.5 3"
            fill="none"
          />
          <path
            d="M110 176 C 116 180, 116 190, 110 194 C 104 190, 104 180, 110 176 Z
               M101 185 C 105 179, 115 179, 119 185 C 115 191, 105 191, 101 185 Z"
            className="stroke-rose-500 fill-rose-100"
            strokeWidth="1.2"
            opacity="0.9"
          />
          <circle cx="110" cy="185" r="2.5" className="fill-plum-600" />
        </svg>

        <p className="mt-4 max-w-sm text-center text-[15px] text-charcoal-soft">
          Your Sanctuary grows when you reflect, clarify, and learn.
        </p>
      </Card>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="text-center" padded={false}>
            <div className="px-3 py-5">
              <p className="font-serif-display text-3xl text-plum-700">
                {stat.value}
              </p>
              <p className="mt-1 text-xs leading-snug text-charcoal-soft">
                {stat.label}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-charcoal-soft/80">
        There's no streak to keep and nothing to lose — only what you choose
        to notice, at your own pace.
      </p>
    </div>
  );
}
