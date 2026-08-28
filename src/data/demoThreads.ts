// Demo/fixture data for the Threads and Patterns pages. Replaces the old
// standalone 5-strand system (src/data/strands.ts + reflections.ts,
// removed) - every entry here now points at a real Psychology Index
// concept id instead of an invented strand label.
//
// Mapping used when migrating the old strand ids (see audit notes):
//   trust      -> 16 Trust               (Relationship Psychology)
//   boundaries -> 8  Boundaries          (Interpersonal Communication)
//   affection  -> 12 Emotional Safety    (Emotional Safety) - judgment call,
//                Validation was the other candidate; Emotional Safety was
//                chosen because the original "affection" entries described
//                a general felt sense of care/safety rather than a specific
//                feelings-were-acknowledged moment, which is what
//                Validation is narrowly about.
//   conflict   -> 11 Conflict            (Interpersonal Communication)
//   repair     -> 3  Repair              (Interpersonal Communication)

export interface DemoThreadEntry {
  id: string;
  date: string;
  emotion: string;
  excerpt: string;
  conceptIds: number[];
}

export const demoThreadEntries: DemoThreadEntry[] = [
  {
    id: "jul-4",
    date: "Jul 4",
    emotion: "Hurt",
    excerpt:
      "My partner and I argued again about money. I felt dismissed when I tried to explain how stressed I was about it.",
    conceptIds: [11],
  },
  {
    id: "jul-1",
    date: "Jul 1",
    emotion: "Calm",
    excerpt:
      "We had a quiet evening in. He asked how my week was going and actually listened without checking his phone.",
    conceptIds: [16, 12],
  },
  {
    id: "jun-27",
    date: "Jun 27",
    emotion: "Hurt",
    excerpt: "He said I was being dramatic when I got upset about the plans changing last minute.",
    conceptIds: [11],
  },
  {
    id: "jun-24",
    date: "Jun 24",
    emotion: "Hopeful",
    excerpt:
      "He apologized for Tuesday and said he'd try to notice when I need space during arguments. It felt sincere.",
    conceptIds: [3],
  },
  {
    id: "jun-18",
    date: "Jun 18",
    emotion: "Confused",
    excerpt: "I tried to talk about how I was feeling and he changed the subject to something unrelated.",
    conceptIds: [11, 8],
  },
  {
    id: "jun-14",
    date: "Jun 14",
    emotion: "Calm",
    excerpt:
      "I told him I needed the weekend to myself to recharge. He said that was fine and didn't push back.",
    conceptIds: [8, 16],
  },
  {
    id: "jun-10",
    date: "Jun 10",
    emotion: "Anxious",
    excerpt: "He rolled his eyes when I brought it up again, but later texted to check in on me.",
    conceptIds: [11, 3],
  },
  {
    id: "jun-3",
    date: "Jun 3",
    emotion: "Calm",
    excerpt: "Small thing, but he remembered I don't like surprises and asked before inviting people over.",
    conceptIds: [8, 12],
  },
];

export type PatternStatus = "Noticed" | "Emerging" | "Confirmed";

export interface DemoPattern {
  id: string;
  name: string;
  conceptId: number;
  status: PatternStatus;
  occurrences: number;
  summary: string;
  hasDeepDive: boolean;
}

export const demoPatterns: DemoPattern[] = [
  {
    id: "emotional-dismissal",
    name: "Emotional Dismissal",
    conceptId: 11,
    status: "Confirmed",
    occurrences: 6,
    summary:
      "You've described expressing a feeling and having it minimized or brushed aside more than once.",
    hasDeepDive: true,
  },
  {
    id: "apology-without-change",
    name: "Apology Without Change",
    conceptId: 3,
    status: "Emerging",
    occurrences: 4,
    summary:
      "Apologies tend to follow these moments, though it's still unclear whether the underlying behavior shifts afterward.",
    hasDeepDive: false,
  },
  {
    id: "boundary-testing",
    name: "Boundary Testing",
    conceptId: 8,
    status: "Confirmed",
    occurrences: 3,
    summary:
      "A few entries describe a boundary being stated and then gently pushed against before being respected.",
    hasDeepDive: false,
  },
  {
    id: "active-listening-moments",
    name: "Active Listening Moments",
    conceptId: 16,
    status: "Noticed",
    occurrences: 4,
    summary:
      "Several entries mention feeling genuinely heard — worth noticing alongside the harder moments.",
    hasDeepDive: false,
  },
  {
    id: "small-repair-gestures",
    name: "Small Repair Gestures",
    conceptId: 12,
    status: "Confirmed",
    occurrences: 5,
    summary:
      "Small acts of remembering your preferences and checking in appear regularly across your entries.",
    hasDeepDive: false,
  },
];
