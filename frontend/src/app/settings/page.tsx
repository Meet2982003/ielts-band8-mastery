"use client";

import { useEffect, useState } from "react";
import { Smartphone, CheckCircle2, Server, Save, LogOut, UserCheck } from "lucide-react";
import { apiFetch, UserProfile } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function SettingsPage() {
  const { user, logout, refreshUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [health, setHealth] = useState<{ status: string; database: string; totalTests: number; totalUsers?: number } | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<UserProfile>("/api/settings").then(setProfile).catch(() => {});
    apiFetch<{ status: string; database: string; totalTests: number; totalUsers?: number }>("/api/health")
      .then(setHealth)
      .catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    await apiFetch<UserProfile>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(profile),
    });
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Settings &amp; Mobile Setup
        </h1>
        <p className="text-sm text-muted mt-1">
          Configure your Band target, exam date, account session, and install as a native app on your iPhone 15 Pro Max.
        </p>
      </div>

      {/* Active Account Card */}
      {user && (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-ink truncate">
                {user.fullName || user.studentName}
                <span className="ml-2 text-xs font-medium text-muted">
                  @{user.username || "student"}
                </span>
              </div>
              <div className="text-xs text-muted truncate">
                {user.email} · Saved securely in PostgreSQL
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold active:scale-95 transition shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      )}

      {/* Backend Health Status */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-card flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-ink">
              Java Spring Boot + {health?.database || "PostgreSQL"}
            </div>
            <div className="text-xs text-muted">
              {health
                ? `${health.totalTests} tests synced live${health.totalUsers !== undefined ? ` · ${health.totalUsers} registered accounts` : ""}`
                : "Checking connection…"}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" /> {health?.status || "..."}
        </span>
      </div>

      {/* Profile Form */}
      {profile && (
        <form onSubmit={save} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-4">
          <h2 className="font-extrabold text-base text-ink">Goal Calibration</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Student Name</span>
              <input
                type="text"
                value={profile.studentName}
                onChange={(e) => setProfile({ ...profile, studentName: e.target.value })}
                className="mt-1 w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-slate-700">Target Overall Band</span>
              <input
                type="number"
                step="0.5"
                min="5"
                max="9"
                value={profile.targetBand}
                onChange={(e) => setProfile({ ...profile, targetBand: Number(e.target.value) })}
                className="mt-1 w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-slate-700">Exam Date</span>
              <input
                type="date"
                value={profile.examDate}
                onChange={(e) => setProfile({ ...profile, examDate: e.target.value })}
                className="mt-1 w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-slate-700">Daily Study Hours</span>
              <input
                type="number"
                step="0.5"
                min="1"
                max="12"
                value={profile.dailyHours}
                onChange={(e) => setProfile({ ...profile, dailyHours: Number(e.target.value) })}
                className="mt-1 w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-slate-700">Exam Track</span>
            <select
              value={profile.examTrack}
              onChange={(e) => setProfile({ ...profile, examTrack: e.target.value })}
              className="mt-1 w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            >
              <option value="ACADEMIC">IELTS Academic</option>
              <option value="GENERAL">IELTS General Training</option>
            </select>
          </label>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-bold active:scale-95 transition"
          >
            <Save className="w-4 h-4" />
            {saved ? "Saved!" : "Save Target Settings"}
          </button>
        </form>
      )}

      {/* iPhone 15 Pro Max Install Guide */}
      <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-brand font-extrabold text-sm">
          <Smartphone className="w-5 h-5" />
          Install on iPhone 15 Pro Max (Full-Screen App)
        </div>
        <ol className="text-xs text-slate-700 space-y-1.5 list-decimal list-inside leading-relaxed">
          <li>Open your live Vercel URL in <strong>Safari</strong> on iPhone 15 Pro Max.</li>
          <li>Tap the <strong>Share</strong> icon (square with arrow pointing up).</li>
          <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
          <li>Launch <strong>IELTS 8+</strong> from your home screen for Dynamic Island-safe, native full-screen prep with real BBC audio!</li>
        </ol>
      </div>
    </div>
  );
}
