"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpenCheck,
  Timer,
  Sparkles,
  CalendarCheck,
  Award,
  BookText,
  BookMarked,
  LogOut,
  Loader2,
  RefreshCw,
} from "lucide-react";
import DailyPracticeTimer from "@/components/DailyPracticeTimer";
import ProfileModal from "@/components/ProfileModal";
import { useAuth } from "@/components/AuthProvider";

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
  const { user, loading, backendDown, logout, refreshUser } = useAuth();
  const isLoginRoute = pathname === "/login";
  const isTestRunner = pathname?.startsWith("/tests/");
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setProfileOpen(false);
  }, [pathname]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#06070A] text-white flex flex-col items-center justify-center gap-3 px-6">
        <div className="h-12 w-12 rounded-xl bg-[#1D6FF2] flex items-center justify-center font-extrabold text-base shadow-[0_0_28px_rgba(29,111,242,0.5)]">
          8+
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-300 font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-[#3B82F6]" />
          <span>Loading your IELTS workspace…</span>
        </div>
      </div>
    );
  }

  if (backendDown && !user) {
    return (
      <div className="min-h-screen bg-[#06070A] text-white flex flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="h-12 w-12 rounded-xl bg-[#1D6FF2]/20 border border-[#1D6FF2]/40 flex items-center justify-center font-extrabold text-base text-[#60A5FA]">
          8+
        </div>
        <h1 className="text-xl font-bold">Connecting to Server</h1>
        <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
          If the free-tier backend just woke up from sleep, give it ~45 seconds and tap Retry below.
        </p>
        <button
          type="button"
          onClick={() => refreshUser()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D6FF2] hover:bg-[#1A63DB] text-white text-sm font-semibold active:scale-95 transition"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Connection
        </button>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const initials = (user.fullName || user.studentName || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <div className="min-h-screen flex bg-canvas overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30 overflow-y-auto">
        <div className="px-6 pt-6 pb-4 flex items-center gap-3 shrink-0">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-dark via-brand to-mastery flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
            8+
          </div>
          <div>
            <div className="font-extrabold text-[15px] tracking-tight text-ink leading-tight">
              IELTS Mastery
            </div>
            <div className="text-[11px] font-medium text-muted">
              Target Band {user.targetBand.toFixed(1)} · {user.examTrack}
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

        <div className="p-4 mx-3 mb-4 rounded-2xl bg-gradient-to-br from-indigo-950 to-brand text-white shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200 mb-1">
            <Award className="w-4 h-4 text-emerald-300" />
            Band {user.targetBand.toFixed(1)}+ Sprint Track
          </div>
          <p className="text-[11px] leading-relaxed text-indigo-100/90">
            198+ tests, 100 real BBC audios, 9,900+ words &amp; private PostgreSQL progress.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Always-Visible Sticky Top Header (Desktop + iPhone 15 Pro Max) */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-slate-200/75 safe-top">
          <div className="w-full px-3 sm:px-5 lg:px-6 pb-2.5 lg:py-2.5 flex items-center justify-between gap-2">
            {/* Left: Mobile Logo + Always-Visible Daily Practice Timer */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <Link href="/" className="flex items-center gap-2 lg:hidden shrink-0">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-dark via-brand to-mastery flex items-center justify-center text-white font-extrabold text-[11px] shadow-sm">
                  8+
                </div>
              </Link>
              <DailyPracticeTimer />
            </div>

            {/* Far Top-Right Corner: Profile Initials Icon + Icon-Only Logout Button */}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label="Open profile"
                title={user.fullName || user.studentName}
                className={`h-9 w-9 rounded-full bg-gradient-to-br from-brand-dark via-brand to-indigo-600 text-white text-xs font-extrabold flex items-center justify-center shadow-sm ring-2 transition active:scale-95 ${
                  profileOpen ? "ring-brand/40" : "ring-white hover:ring-brand/25"
                }`}
              >
                {initials}
              </button>
              <button
                type="button"
                onClick={logout}
                aria-label="Log out"
                title="Log out"
                className="h-9 w-9 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200/80 hover:border-rose-200 flex items-center justify-center transition active:scale-95 shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />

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
