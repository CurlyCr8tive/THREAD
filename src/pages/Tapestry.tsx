import { Leaf, Heart, PenLine, BookOpen, HeartHandshake } from "lucide-react";
import Card from "../components/Card";
import Loom from "../components/Loom";
import SpinningWheel from "../components/SpinningWheel";
import ThreadLabel from "../components/ThreadLabel";
import RecentThreadsCard from "../components/RecentThreadsCard";
import ThreadMeaningsCard from "../components/ThreadMeaningsCard";
import { threadMeanings } from "../data/threadMeanings";

const sanctuaryStats = [
  { label: "Reflections this week", value: "7" },
  { label: "Concepts explored", value: "3" },
  { label: "Patterns confirmed", value: "2" },
  { label: "Learning path in progress", value: "1" },
];

interface TapestryProps {
  onNewEntry: () => void;
}

export default function Tapestry({ onNewEntry }: TapestryProps) {
  return (
    <div className="mx-auto max-w-[1400px] px-8 py-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl text-plum-900">Your Tapestry</h1>
          <p className="mt-1 text-[15px] text-charcoal-soft">You weave. The world grows.</p>
        </div>
        <div className="flex items-start gap-2 text-right text-sm text-charcoal-soft">
          <p className="max-w-[220px] leading-snug">
            Every thread you add shapes
            <br />
            the world you're creating.
          </p>
          <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-sage-500" strokeWidth={1.75} />
        </div>
      </header>

      <div className="mt-8 flex flex-wrap items-start gap-4">
        <div className="mt-10 shrink-0">
          <RecentThreadsCard />
        </div>

        <div className="relative min-w-[380px] max-w-[620px] flex-1">
          <Loom />
          {threadMeanings.map((meaning, i) => (
            <ThreadLabel key={meaning.id} meaning={meaning} delay={i * 0.4} />
          ))}
        </div>

        <div className="mt-10 shrink-0">
          <SpinningWheel />
        </div>

        <div className="mt-10 flex w-64 shrink-0 flex-col gap-4">
          <ThreadMeaningsCard />
          <Card>
            <h2 className="text-[15px] font-medium text-charcoal">Your Sanctuary</h2>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              {sanctuaryStats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between gap-3">
                  <span className="text-charcoal-soft">{stat.label}</span>
                  <span className="font-medium text-plum-700">{stat.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row">
        <Card className="flex flex-1 flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-medium text-charcoal">What will you weave next?</p>
            <p className="text-sm text-charcoal-soft">
              Reflection. Learning. Compassion. You choose the next thread.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onNewEntry}
              className="flex items-center gap-2 rounded-full bg-plum-600 px-4 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-plum-700"
            >
              <PenLine className="h-4 w-4" strokeWidth={1.75} />
              New Journal Entry
            </button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-full bg-sage-100 px-4 py-2.5 text-sm font-medium text-sage-600 transition-colors hover:bg-sage-100/70"
            >
              <BookOpen className="h-4 w-4" strokeWidth={1.75} />
              Explore a Concept
            </button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-full bg-rose-100 px-4 py-2.5 text-sm font-medium text-rose-500 transition-colors hover:bg-rose-100/70"
            >
              <HeartHandshake className="h-4 w-4" strokeWidth={1.75} />
              Practice Something New
            </button>
          </div>
        </Card>

        <Card className="flex max-w-sm shrink-0 items-center gap-3">
          <Leaf className="h-5 w-5 shrink-0 text-sage-500" strokeWidth={1.75} />
          <p className="text-sm text-charcoal-soft">
            We don't need perfect people to weave a better world. We need real
            ones.
          </p>
          <Heart className="h-5 w-5 shrink-0 text-rose-400" strokeWidth={1.75} />
        </Card>
      </div>
    </div>
  );
}
