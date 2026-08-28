import { useState } from "react";
import {
  ChevronLeft,
  MoreHorizontal,
  Sparkles,
  Frown,
  Angry,
  AlertCircle,
  HelpCircle,
  Smile,
  Pencil,
  Sprout,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Card from "../components/Card";

interface ExploreThemeProps {
  onBack: () => void;
}

const emotions: { label: string; icon: LucideIcon }[] = [
  { label: "Hurt", icon: Frown },
  { label: "Angry", icon: Angry },
  { label: "Anxious", icon: AlertCircle },
  { label: "Confused", icon: HelpCircle },
  { label: "Calm", icon: Smile },
  { label: "Other", icon: MoreHorizontal },
];

const frequencies = ["Never", "Once", "Sometimes", "Often", "I'm not sure"];

const relatedEntries = [
  {
    date: "Jun 27",
    snippet: "He said I was being dramatic when I got upset…",
  },
  {
    date: "Jun 18",
    snippet: "I tried to talk about how I was feeling and he changed…",
  },
  {
    date: "Jun 10",
    snippet: "He rolled his eyes when I brought it up again…",
  },
];

export default function ExploreTheme({ onBack }: ExploreThemeProps) {
  const [emotion, setEmotion] = useState<string | null>("Hurt");
  const [frequency, setFrequency] = useState<string | null>("Often");
  const [thoughts, setThoughts] = useState(
    "I felt like my feelings didn't matter. I kept thinking, 'Why can't he just listen?'"
  );

  return (
    <div className="px-10 py-10">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-charcoal-soft transition-colors hover:text-plum-600"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
          Exploring a theme
        </button>
        <button className="rounded-full p-1.5 text-charcoal-soft hover:bg-plum-50">
          <MoreHorizontal className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif-display text-3xl text-plum-900">
                Emotional Dismissal
              </h1>
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-medium text-rose-500">
                Communication Pattern
              </span>
            </div>
            <p className="mt-2 max-w-xl text-[15px] text-charcoal-soft">
              Several parts of your journal resemble this concept from
              interpersonal communication research.
            </p>
          </div>

          <Card className="bg-plum-50/50">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum-100">
                <Sparkles className="h-4.5 w-4.5 text-plum-600" strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-medium text-charcoal">Why this showed up</p>
                <p className="mt-1 text-[15px] text-charcoal-soft">
                  You described expressing a feeling, feeling dismissed or
                  minimized, and this happening more than once.
                </p>
                <button className="mt-2 text-sm font-medium text-plum-600 hover:underline">
                  Learn more &rsaquo;
                </button>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-[15px] font-medium text-charcoal">
              Before we look at the research, I'd like to understand your
              experience better.
            </h2>

            <div className="mt-6">
              <p className="text-sm font-medium text-charcoal-soft">
                How were you feeling during this interaction?
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {emotions.map(({ label, icon: Icon }) => {
                  const isActive = emotion === label;
                  return (
                    <button
                      key={label}
                      onClick={() => setEmotion(label)}
                      className={`flex w-20 flex-col items-center gap-1.5 rounded-2xl border py-3 text-xs transition-colors ${
                        isActive
                          ? "border-plum-500 bg-plum-50 text-plum-700"
                          : "border-plum-100 text-charcoal-soft hover:bg-plum-50/60"
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6">
              <p className="text-sm font-medium text-charcoal-soft">
                What thoughts were going through your mind?
              </p>
              <div className="relative mt-3">
                <textarea
                  value={thoughts}
                  onChange={(e) => setThoughts(e.target.value)}
                  rows={2}
                  className="w-full resize-none rounded-2xl border border-plum-100 bg-cream/40 p-4 pr-10 text-[15px] text-charcoal outline-none focus:border-plum-300"
                />
                <Pencil
                  className="absolute right-4 top-4 h-4 w-4 text-charcoal-soft/60"
                  strokeWidth={1.75}
                />
              </div>
            </div>

            <div className="mt-6">
              <p className="text-sm font-medium text-charcoal-soft">
                Has something similar happened before?
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {frequencies.map((freq) => {
                  const isActive = frequency === freq;
                  return (
                    <button
                      key={freq}
                      onClick={() => setFrequency(freq)}
                      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                        isActive
                          ? "border-plum-500 bg-plum-50 text-plum-700"
                          : "border-plum-100 text-charcoal-soft hover:bg-plum-50/60"
                      }`}
                    >
                      {freq}
                    </button>
                  );
                })}
              </div>
            </div>

            <button className="mt-7 rounded-2xl bg-plum-600 px-6 py-3 text-sm font-medium text-cream shadow-sm transition-colors hover:bg-plum-700">
              Save &amp; Continue
            </button>
          </Card>

          <Card className="flex items-center gap-4 bg-sage-100/50">
            <Sprout className="h-6 w-6 shrink-0 text-sage-600" strokeWidth={1.75} />
            <p className="text-[15px] text-charcoal-soft">
              Next, we'll look at the research together and see how it
              connects to your experience.
            </p>
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <Card>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-charcoal">
                Your related entries
              </p>
              <span className="text-xs text-charcoal-soft">
                {relatedEntries.length} entries
              </span>
            </div>
            <ul className="mt-4 flex flex-col gap-4">
              {relatedEntries.map((entry) => (
                <li key={entry.date} className="flex gap-2.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-plum-300" />
                  <div>
                    <p className="text-xs font-medium text-plum-500">
                      {entry.date}
                    </p>
                    <p className="text-sm text-charcoal-soft">
                      {entry.snippet}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <button className="mt-4 text-sm font-medium text-plum-600 hover:underline">
              View timeline &rsaquo;
            </button>
          </Card>

          <Card className="bg-cream-dark/40">
            <p className="text-sm font-medium text-charcoal">
              About this concept
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">
              Emotional dismissal occurs when someone minimizes, ignores, or
              invalidates your feelings.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">
              Common in relationships experiencing communication pattern
              challenges.
            </p>
            <button className="mt-3 text-sm font-medium text-plum-600 hover:underline">
              Learn more &rsaquo;
            </button>
          </Card>
        </div>
      </div>

      <div className="mx-auto mt-6 flex max-w-3xl items-center gap-3 rounded-2xl bg-plum-50/60 px-5 py-4 lg:max-w-none">
        <Sprout className="h-5 w-5 shrink-0 text-plum-500" strokeWidth={1.75} />
        <p className="text-sm text-charcoal-soft">
          <span className="font-medium text-charcoal">
            You're in control.
          </span>{" "}
          I'm here to help you understand.
        </p>
      </div>
    </div>
  );
}
