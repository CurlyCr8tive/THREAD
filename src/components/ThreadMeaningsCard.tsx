import Card from "./Card";
import { threadMeanings } from "../data/threadMeanings";

export default function ThreadMeaningsCard() {
  return (
    <Card>
      <h2 className="text-[15px] font-medium text-charcoal">Thread Meanings</h2>
      <ul className="mt-4 flex flex-col gap-3">
        {threadMeanings.map((meaning) => {
          const Icon = meaning.icon;
          return (
            <li key={meaning.id} className="flex items-center gap-3">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${meaning.bg}`}
              >
                <Icon className={`h-4 w-4 ${meaning.text}`} strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-medium text-charcoal">{meaning.label}</p>
                <p className="text-xs text-charcoal-soft">{meaning.subtitle}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
