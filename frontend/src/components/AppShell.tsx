"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpenCheck,
  Timer,
  Sparkles,
  CalendarCheck,
  Settings,
  Award,
  BookText,
  BookMarked,
} from "lucide-react";
import DailyPracticeTimer from "@/components/DailyPracticeTimer";

const SIDEBAR_ITEMS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/practice", label: "Practice", icon: BookOpenCheck },
  { href: "/mocks", label: "Mocks", icon: Timer },
  { href: "/vocabulary", label: "Vocabulary", icon: BookMarked },
  { href: "/grammar", label: "Grammar", icon: BookText },
  { href: "/coach", label: "Coach Aria", icon: Sparkles },
  { href: "/plan", label: "9-Day Plan", icon: CalendarCheck },
];

const MOBILE_ITEMS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/practice", label: "Practice", icon: BookOpenCheck },
  { href: "/vocabulary", label: "Vocab", icon: BookMarked },
  { href: "/grammar", label: "Grammar", icon: BookText },
  { href: "/coach", label: "Coach", icon: Sparkles },
  { href: "/plan", label: "Plan", icon: CalendarCheck },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isTestRunner = pathname?.startsWith("/tests/");

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <div className="min-h-screen flex bg-canvas overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="px-6 pt-7 pb-5 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-dark via-brand to-mastery flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
            8+
          </div>
          <div>
            <div className="font-extrabold text-[15px] tracking-tight text-ink leading-tight">
              IELTS Mastery
            </div>
            <div className="text-[11px] font-medium text-muted">
              Target Band 8.0 · Jan 6
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {SIDEBAR_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? "bg-brand-soft text-brand shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-ink"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.4 : 2} />
                <span>{label}</span>
                {href === "/coach" && (
                  <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-brand text-white">
                    AI
                  </span>
                )}
                {href === "/vocabulary" && (
                  <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    All
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 m-3 rounded-2xl bg-gradient-to-br from-indigo-950 to-brand text-white">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200 mb-1">
            <Award className="w-4 h-4 text-emerald-300" />
            Band 8+ Guarantee Track
          </div>
          <p className="text-[11px] leading-relaxed text-indigo-100/90">
            198+ tests, 100 real BBC audios, 9,900+ words, and adaptive targets for Jan 6, 2027.
          </p>
        </div>

        <div className="px-3 pb-5">
          <Link
            href="/settings"
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              pathname === "/settings"
                ? "bg-brand-soft text-brand"
                : "text-slate-600 hover:bg-slate-50 hover:text-ink"
            }`}
          >
            <Settings className="w-[18px] h-[18px]" />
            <span>Settings & Mobile</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Always-Visible Sticky Top Header (Desktop + iPhone 15 Pro Max) */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-slate-200/75 safe-top">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pb-2.5 lg:py-2.5 flex items-center justify-between gap-2">
            {/* Left: Mobile Logo / Desktop Context Label */}
            <Link href="/" className="flex items-center gap-2 lg:hidden shrink-0">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-dark via-brand to-mastery flex items-center justify-center text-white font-extrabold text-[11px] shadow-sm">
                8+
              </div>
              <div className="font-extrabold text-[14px] tracking-tight text-ink leading-none hidden sm:block">
                IELTS 8+
              </div>
            </Link>

            <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-slate-600 shrink-0">
              <span>Today&apos;s Active Practice Timer</span>
              <span className="text-[11px] font-medium text-muted">
                · Auto-pauses when idle or tab closed
              </span>
            </div>

            {/* Center/Right: Always-Visible Daily Practice Timer + Mobile Settings */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 ml-auto">
              <DailyPracticeTimer />
              {!isTestRunner && (
                <Link
                  href="/settings"
                  aria-label="Settings"
                  className="lg:hidden h-8 w-8 rounded-xl flex items-center justify-center bg-slate-100/80 text-slate-700 active:scale-95 transition shrink-0"
                >
                  <Settings className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </header>

        <main
          className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 ${
            isTestRunner ? "pt-3 pb-10" : "pt-5 pb-28 lg:pb-12"
          }`}
        >
          {children}
        </main>
      </div>

      {/* iPhone 15 Pro Max Bottom Tab Bar */}
      {!isTestRunner && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/92 backdrop-blur-xl border-t border-slate-200/80 shadow-nav safe-bottom"
        >
          <div className="grid grid-cols-6 px-1 pt-2">
            {MOBILE_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex flex-col items-center justify-center min-h-[46px] rounded-xl transition-all active:scale-95 ${
                    active ? "text-brand" : "text-slate-500"
                  }`}
                >
                  <div
                    className={`p-1.5 rounded-xl transition-colors ${
                      active ? "bg-brand-soft" : ""
                    }`}
                  >
                    <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.4 : 1.9} />
                  </div>
                  <span
                    className={`text-[10px] mt-0.5 leading-none ${
                      active ? "font-bold" : "font-medium"
                    }`}
                  >
                    {label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
