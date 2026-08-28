import { LifeBuoy, Scale, Users2, Stethoscope, ShieldAlert, ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// TODO: replace every placeholder body below with real, vetted resource
// content (verified hotline numbers, named organizations, jurisdiction-
// appropriate legal/advocacy and law-enforcement contact info) before
// this is shown to a real Weaver. Nothing here is a real phone number
// or organization - this pass only builds the routing and the visually
// distinct treatment, per the Systems & Requirements doc.
interface SupportResource {
  id: string;
  icon: LucideIcon;
  label: string;
  body: string;
}

const RESOURCES: SupportResource[] = [
  {
    id: "crisis-hotline",
    icon: LifeBuoy,
    label: "Crisis / support hotline",
    body: "Placeholder — a 24/7 hotline number and what to expect when you call would go here.",
  },
  {
    id: "legal-advocacy",
    icon: Scale,
    label: "Legal advocacy information",
    body: "Placeholder — information about legal advocates who can walk through your options would go here.",
  },
  {
    id: "local-orgs",
    icon: Users2,
    label: "Local domestic violence or victim-advocacy organizations",
    body: "Placeholder — a way to find organizations local to you would go here.",
  },
  {
    id: "therapy-referral",
    icon: Stethoscope,
    label: "Therapy / counseling referral information",
    body: "Placeholder — how to find a therapist experienced with this kind of situation would go here.",
  },
  {
    id: "law-enforcement",
    icon: ShieldAlert,
    label: "Law enforcement",
    body: "Placeholder — non-emergency and emergency contact information would go here.",
  },
];

export default function SupportResourceMenu() {
  return (
    <div className="rounded-2xl border border-stone-300 bg-stone-100 p-6">
      <h2 className="text-lg font-medium text-stone-800">Support Resources</h2>
      <p className="mt-2 text-sm text-stone-600">
        You don't have to figure this out alone. Here are some types of
        support other people have used in similar situations:
      </p>

      <div className="mt-5 flex flex-col gap-2">
        {RESOURCES.map((resource) => {
          const Icon = resource.icon;
          return (
            <details
              key={resource.id}
              className="group rounded-xl border border-stone-300 bg-white/70 px-4 py-3"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-medium text-stone-800 [&::-webkit-details-marker]:hidden">
                <Icon className="h-4 w-4 shrink-0 text-stone-500" strokeWidth={1.75} />
                <span className="flex-1">{resource.label}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-open:rotate-180"
                  strokeWidth={1.75}
                />
              </summary>
              <p className="mt-2 pl-7 text-sm text-stone-600">{resource.body}</p>
            </details>
          );
        })}
      </div>

      <p className="mt-5 border-t border-stone-300 pt-4 text-xs text-stone-500">
        You can return to this list anytime from Settings &gt; Support Resources.
      </p>
    </div>
  );
}
