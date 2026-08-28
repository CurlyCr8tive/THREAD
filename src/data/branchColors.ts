export interface BranchColor {
  bg: string;
  text: string;
  dot: string;
}

const fallback: BranchColor = {
  bg: "bg-cream-dark",
  text: "text-charcoal-soft",
  dot: "bg-charcoal-soft",
};

export const branchColors: Record<string, BranchColor> = {
  "Interpersonal Communication": {
    bg: "bg-sage-100",
    text: "text-sage-600",
    dot: "bg-sage-500",
  },
  "Relationship Psychology": {
    bg: "bg-rose-100",
    text: "text-rose-500",
    dot: "bg-rose-500",
  },
  "Trauma Psychology": {
    bg: "bg-rosewood-100",
    text: "text-rosewood-600",
    dot: "bg-rosewood-500",
  },
  "Emotional Safety": {
    bg: "bg-lavender-100",
    text: "text-lavender-600",
    dot: "bg-lavender-500",
  },
  "Coercive Control": {
    bg: "bg-clay-100",
    text: "text-clay-600",
    dot: "bg-clay-500",
  },
  "Neurodivergent Communication": {
    bg: "bg-sky-100",
    text: "text-sky-600",
    dot: "bg-sky-500",
  },
  Grief: {
    bg: "bg-plum-50",
    text: "text-plum-600",
    dot: "bg-plum-500",
  },
  "Family Systems": {
    bg: "bg-gold-100",
    text: "text-gold-600",
    dot: "bg-gold-500",
  },
};

export function getBranchColor(branch: string): BranchColor {
  return branchColors[branch] ?? fallback;
}
