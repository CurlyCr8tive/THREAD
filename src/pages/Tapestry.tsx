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
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="border-b border-plum-100 bg-gradient-to-b from-cream to-cream/80 px-8 py-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-serif text-4xl font-bold text-charcoal">Your Tapestry</h1>
          <p className="mt-2 text-charcoal-soft">Every thread you add shapes the world you're creating.</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-8 py-12">
        <div className="mx-auto max-w-6xl">
          {/* Loom Section - Centered & Prominent */}
          <div className="mb-12 flex flex-col items-center">
            <div className="relative w-full max-w-3xl">
              <Loom />
              {/* Thread labels positioned around loom */}
              <div className="relative mt-0">
                {threadMeanings.map((meaning, i) => (
                  <ThreadLabel key={meaning.id} meaning={meaning} delay={i * 0.4} />
                ))}
              </div>
            </div>
          </div>

          {/* Supporting Content Grid */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Column - Recent Threads */}
            <div className="lg:col-span-1">
              <RecentThreadsCard />
            </div>

            {/* Center Column - Spinning Wheel & Stats */}
            <div className="flex flex-col gap-8 lg:col-span-1">
              <div className="flex justify-center">
                <SpinningWheel />
              </div>
              <Card>
                <h2 className="text-base font-semibold text-charcoal">Your Sanctuary</h2>
                <div className="mt-4 space-y-3">
                  {sanctuaryStats.map((stat) => (
                    <div key={stat.label} className="flex items-center justify-between">
                      <span className="text-sm text-charcoal-soft">{stat.label}</span>
                      <span className="font-semibold text-plum-600">{stat.value}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Right Column - Thread Meanings */}
            <div className="lg:col-span-1">
              <ThreadMeaningsCard />
            </div>
          </div>

          {/* Action Section */}
          <div className="mt-12 space-y-6">
            {/* Primary CTA Card */}
            <Card className="bg-gradient-to-r from-plum-50 to-cream border-plum-100 p-8">
              <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div>
                  <h2 className="text-xl font-semibold text-charcoal">What will you weave next?</h2>
                  <p className="mt-2 text-charcoal-soft">
                    Reflection. Learning. Compassion. You choose the next thread.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onNewEntry}
                    className="inline-flex items-center gap-2 rounded-full bg-plum-600 px-6 py-3 font-medium text-cream transition-all hover:bg-plum-700 hover:shadow-md active:bg-plum-800"
                  >
                    <PenLine className="h-4 w-4" strokeWidth={2} />
                    New Entry
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-sage-500 px-6 py-3 font-medium text-sage-600 transition-all hover:bg-sage-50 hover:shadow-md"
                  >
                    <BookOpen className="h-4 w-4" strokeWidth={2} />
                    Explore
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-rose-400 px-6 py-3 font-medium text-rose-500 transition-all hover:bg-rose-50 hover:shadow-md"
                  >
                    <HeartHandshake className="h-4 w-4" strokeWidth={2} />
                    Practice
                  </button>
                </div>
              </div>
            </Card>

            {/* Inspirational Footer Card */}
            <Card className="border-l-4 border-sage-500 bg-sage-50/50 p-6">
              <div className="flex items-center gap-4">
                <Leaf className="h-6 w-6 shrink-0 text-sage-600" strokeWidth={1.5} />
                <p className="text-charcoal">
                  We don't need perfect people to weave a better world. We need real ones.
                </p>
                <Heart className="h-6 w-6 shrink-0 text-rose-400" strokeWidth={1.5} />
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
