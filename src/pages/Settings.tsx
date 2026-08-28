import { useState } from "react";
import { LifeBuoy } from "lucide-react";
import Card from "../components/Card";
import SupportResourceMenu from "../components/SupportResourceMenu";

export default function Settings() {
  const [showSupportResources, setShowSupportResources] = useState(false);

  return (
    <div className="mx-auto max-w-2xl px-10 py-12">
      <header className="mb-8">
        <h1 className="font-serif-display text-3xl text-plum-900">Settings</h1>
        <p className="mt-2 text-[15px] text-charcoal-soft">
          Your account, privacy, and preferences for how Thread supports
          your reflection practice.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        <Card>
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-dark">
              <LifeBuoy className="h-4.5 w-4.5 text-charcoal-soft" strokeWidth={1.75} />
            </div>
            <div className="flex-1">
              <p className="font-medium text-charcoal">Support Resources</p>
              <p className="mt-1 text-sm text-charcoal-soft">
                Available any time you want them, whether or not anything
                you've written has surfaced them.
              </p>
              <button
                type="button"
                onClick={() => setShowSupportResources((v) => !v)}
                className="mt-4 rounded-full border border-plum-300 px-4 py-2 text-sm font-medium text-plum-600 transition-colors hover:bg-plum-50"
              >
                {showSupportResources ? "Hide" : "View"} Support Resources
              </button>
            </div>
          </div>
        </Card>

        {showSupportResources && <SupportResourceMenu />}
      </div>
    </div>
  );
}
