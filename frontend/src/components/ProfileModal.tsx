"use client";

import { useEffect, useState } from "react";
import { X, Save, CheckCircle2, Loader2, Server, AlertCircle } from "lucide-react";
import { apiFetch, ApiError, UserProfile } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ProfileModal({ open, onClose }: ProfileModalProps) {
  const { user, refreshUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [targetBand, setTargetBand] = useState("8.0");
  const [examDate, setExamDate] = useState("2027-01-06");
  const [dailyHours, setDailyHours] = useState("6.5");
  const [examTrack, setExamTrack] = useState("ACADEMIC");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<{ status: string; database: string; totalTests: number } | null>(null);

  useEffect(() => {
    if (!open || !user) return;
    setFullName(user.fullName || user.studentName || "");
    setTargetBand(String(user.targetBand ?? 8.0));
    setExamDate(user.examDate || "2027-01-06");
    setDailyHours(String(user.dailyHours ?? 6.5));
    setExamTrack(user.examTrack || "ACADEMIC");
    setSaved(false);
    setError(null);

    apiFetch<{ status: string; database: string; totalTests: number }>("/api/health")
      .then(setHealth)
      .catch(() => setHealth(null));
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !user) return null;

  const initials = (fullName || user.fullName || user.studentName || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    if (fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch<UserProfile>("/api/settings", {
        method: "PUT",
        body: JSON.stringify({
          fullName: fullName.trim(),
          studentName: fullName.trim(),
          targetBand: Number(targetBand) || 8.0,
          dailyHours: Number(dailyHours) || 6.5,
          examDate,
          examTrack,
        }),
      });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 rounded-full bg-gradient-to-br from-brand-dark via-brand to-indigo-600 text-white text-sm font-extrabold flex items-center justify-center shadow-sm shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 id="profile-modal-title" className="text-base font-extrabold text-ink truncate">
                {user.fullName || user.studentName}
              </h2>
              <p className="text-xs text-muted truncate">
                @{user.username || "student"} {user.email ? `· ${user.email}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/70 hover:text-ink transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Editable Form */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs font-medium text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {saved && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Profile updated and saved to database!</span>
            </div>
          )}

          <label className="block">
            <span className="text-xs font-bold text-slate-700">Full Name</span>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-ink focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Target Band</span>
              <input
                type="number"
                step="0.5"
                min="5"
                max="9"
                required
                value={targetBand}
                onChange={(e) => setTargetBand(e.target.value)}
                className="mt-1 w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-ink tabular-nums focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-slate-700">Daily Goal (hrs)</span>
              <input
                type="number"
                step="0.5"
                min="1"
                max="12"
                required
                value={dailyHours}
                onChange={(e) => setDailyHours(e.target.value)}
                className="mt-1 w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-ink tabular-nums focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-slate-700">Exam Date</span>
              <input
                type="date"
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="mt-1 w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-ink focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-slate-700">Exam Track</span>
              <select
                value={examTrack}
                onChange={(e) => setExamTrack(e.target.value)}
                className="mt-1 w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-ink focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition"
              >
                <option value="ACADEMIC">Academic</option>
                <option value="GENERAL">General</option>
              </select>
            </label>
          </div>

          {/* Read-only DB Status strip */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/75 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <Server className="w-3.5 h-3.5 text-emerald-600" />
              {health ? `${health.database} · ${health.totalTests} tests` : "PostgreSQL"}
            </span>
            <span className="font-bold text-emerald-700">
              {health?.status || "Synced"}
            </span>
          </div>

          {/* Actions */}
          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 h-10 rounded-xl bg-brand hover:bg-brand-dark disabled:opacity-60 text-white text-sm font-bold active:scale-95 transition shadow-sm"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
