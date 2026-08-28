import {
  Shrub,
  TreeDeciduous,
  Flower2,
  Sparkles,
  Leaf,
  Heart,
  Droplets,
  CloudRain,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface ThreadMeaning {
  id: string;
  label: string;
  subtitle: string;
  icon: LucideIcon;
  bg: string;
  text: string;
  position: { top: string; left: string };
}

export const threadMeanings: ThreadMeaning[] = [
  {
    id: "boundaries",
    label: "Boundaries",
    subtitle: "Root threads",
    icon: Shrub,
    bg: "bg-clay-100",
    text: "text-clay-600",
    position: { top: "22%", left: "4%" },
  },
  {
    id: "trust",
    label: "Trust",
    subtitle: "Branch threads",
    icon: TreeDeciduous,
    bg: "bg-sage-100",
    text: "text-sage-600",
    position: { top: "18%", left: "44%" },
  },
  {
    id: "emotional-safety",
    label: "Emotional Safety",
    subtitle: "Flower threads",
    icon: Flower2,
    bg: "bg-rose-100",
    text: "text-rose-500",
    position: { top: "26%", left: "76%" },
  },
  {
    id: "validation",
    label: "Validation",
    subtitle: "Golden threads",
    icon: Sparkles,
    bg: "bg-gold-100",
    text: "text-gold-600",
    position: { top: "44%", left: "4%" },
  },
  {
    id: "repair",
    label: "Repair",
    subtitle: "Vine threads",
    icon: Leaf,
    bg: "bg-moss-100",
    text: "text-moss-600",
    position: { top: "48%", left: "76%" },
  },
  {
    id: "compassion",
    label: "Compassion",
    subtitle: "Moss threads",
    icon: Heart,
    bg: "bg-lavender-100",
    text: "text-lavender-600",
    position: { top: "66%", left: "4%" },
  },
  {
    id: "curiosity",
    label: "Curiosity",
    subtitle: "Water threads",
    icon: Droplets,
    bg: "bg-sky-100",
    text: "text-sky-600",
    position: { top: "72%", left: "38%" },
  },
  {
    id: "reflection",
    label: "Reflection",
    subtitle: "Rain threads",
    icon: CloudRain,
    bg: "bg-plum-50",
    text: "text-plum-600",
    position: { top: "70%", left: "76%" },
  },
];
