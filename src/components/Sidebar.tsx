import {
  Sun,
  BookOpen,
  Waypoints,
  Repeat,
  Layers,
  GraduationCap,
  Sprout,
  User,
  Settings,
  LogOut,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { PageId } from "../App";

interface NavItem {
  id: PageId;
  label: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { id: "today", label: "Today", icon: Sun },
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "threads", label: "Threads", icon: Waypoints },
  { id: "patterns", label: "Patterns", icon: Repeat },
  { id: "tapestry", label: "Tapestry", icon: Layers },
  { id: "learn", label: "Learn", icon: GraduationCap },
  { id: "sanctuary", label: "Sanctuary", icon: Sprout },
  { id: "profile", label: "Profile", icon: User },
  { id: "settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  user?: SupabaseUser | null;
  onSignOut?: () => Promise<void>;
}

export default function Sidebar({ activePage, onNavigate, user, onSignOut }: SidebarProps) {
  const handleSignOut = async () => {
    if (onSignOut) {
      await onSignOut();
    }
  };

  return (
    <aside className="flex max-h-[42vh] w-full shrink-0 flex-col justify-between overflow-y-auto border-b border-plum-100 bg-cream-dark/40 px-4 py-4 md:h-full md:max-h-none md:w-64 md:border-b-0 md:border-r md:px-5 md:py-7">
      <div>
        <div className="mb-2 flex items-center gap-2 px-2">
          <Sprout className="h-6 w-6 text-plum-600" strokeWidth={1.75} />
          <span className="font-serif-display text-2xl italic text-plum-900">
            Thread
          </span>
        </div>
        <div className="mb-4 px-2 md:mb-8">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-px flex-1 bg-plum-200" />
            <span className="h-1 w-1 shrink-0 rounded-full bg-plum-300" />
            <span className="h-px flex-1 bg-plum-200" />
          </div>
          <p className="text-center text-[9px] font-medium tracking-[0.15em] whitespace-nowrap text-sage-600">
            UNDERSTAND · REFLECT · GROW
          </p>
        </div>

        <nav className="flex flex-row gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
          {navItems.map((item) => {
            const isActive = item.id === activePage;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-2.5 text-left text-[15px] transition-colors ${
                  isActive
                    ? "bg-plum-600 text-cream shadow-sm"
                    : "text-charcoal-soft hover:bg-plum-50 hover:text-plum-700"
                }`}
              >
                <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-4 space-y-3">
        {/* User info section */}
        {user && (
          <div className="hidden rounded-2xl border border-plum-200 bg-plum-50/60 p-3 md:block">
            <p className="text-xs font-medium text-charcoal-soft">Signed in as</p>
            <p className="mt-1 truncate text-sm font-medium text-charcoal">
              {user.email}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-2 flex items-center gap-2 text-xs font-medium text-plum-600 hover:text-plum-700"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
              Sign out
            </button>
          </div>
        )}

        {/* Sanctuary section */}
        <div className="hidden rounded-2xl border border-sage-300/60 bg-sage-100/60 p-4 md:block">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-sage-500/20">
            <Sprout className="h-5 w-5 text-sage-600" strokeWidth={1.75} />
          </div>
          <p className="text-sm font-medium text-charcoal">
            Your Sanctuary is growing
          </p>
          <p className="mt-0.5 text-xs text-charcoal-soft">
            7 reflections this week
          </p>
          <button
            type="button"
            onClick={() => onNavigate("sanctuary")}
            className="mt-2 text-xs font-medium text-sage-600 hover:underline"
          >
            View Sanctuary &rsaquo;
          </button>
        </div>
      </div>
    </aside>
  );
}
