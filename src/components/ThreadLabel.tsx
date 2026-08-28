import type { ThreadMeaning } from "../data/threadMeanings";

interface ThreadLabelProps {
  meaning: ThreadMeaning;
  delay?: number;
}

export default function ThreadLabel({ meaning, delay = 0 }: ThreadLabelProps) {
  const Icon = meaning.icon;
  return (
    <div
      className="absolute z-10 flex max-w-[168px] items-center gap-2 rounded-xl border border-white/70 bg-paper/90 px-3 py-2 shadow-md backdrop-blur-sm"
      style={{
        top: meaning.position.top,
        left: meaning.position.left,
        animation: "gentle-float 5s ease-in-out infinite",
        animationDelay: `${delay}s`,
      }}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${meaning.bg}`}
      >
        <Icon className={`h-3.5 w-3.5 ${meaning.text}`} strokeWidth={1.75} />
      </span>
      <div>
        <p className="text-xs font-medium leading-tight text-charcoal">
          {meaning.label}
        </p>
        <p className="text-[10px] leading-tight text-charcoal-soft">
          {meaning.subtitle}
        </p>
      </div>
    </div>
  );
}
