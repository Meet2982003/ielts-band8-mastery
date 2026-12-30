"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Briefcase,
  AlertCircle,
  Sparkles,
  Loader2,
  UserPlus,
} from "lucide-react";
import { apiFetch, ApiError, UserProfile } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import IeltsStudyHalo from "@/components/IeltsStudyHalo";

type Mode = "login" | "register";
type Track = "ACADEMIC" | "GENERAL";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();

  const [mode, setMode] = useState<Mode>("login");
  const [track, setTrack] = useState<Track>("ACADEMIC");

  // Login fields
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register fields
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [targetBand, setTargetBand] = useState("8.0");
  const [dailyHours, setDailyHours] = useState("6.5");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestRegister, setSuggestRegister] = useState(false);
  const [serverStatus, setServerStatus] = useState<"checking" | "ready" | "waking">("checking");
  const [wakeSeconds, setWakeSeconds] = useState(0);
  const cancelAutoLoginRef = useRef(false);

  // Warm up backend as soon as login screen opens and keep polling until ready
  useEffect(() => {
    let active = true;
    let pollTimer: ReturnType<typeof setTimeout> | null = null;
    const startedAt = Date.now();

    const ping = async () => {
      try {
        const res = await fetch("/api/backend/api/ping", { cache: "no-store" });
        if (!active) return;
        if (res.ok) {
          setServerStatus("ready");
          setWakeSeconds(0);
          return;
        }
        setServerStatus("waking");
      } catch {
        if (!active) return;
        setServerStatus("waking");
      }
      setWakeSeconds(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
      pollTimer = setTimeout(ping, 4000);
    };

    ping();
    return () => {
      active = false;
      cancelAutoLoginRef.current = true;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, []);

  const waitForBackendReady = async (maxWaitMs = 180000): Promise<boolean> => {
    const start = Date.now();
    setServerStatus("waking");
    while (!cancelAutoLoginRef.current && Date.now() - start < maxWaitMs) {
      setWakeSeconds(Math.max(1, Math.round((Date.now() - start) / 1000)));
      try {
        const res = await fetch("/api/backend/api/ping", { cache: "no-store" });
        if (res.ok) {
          setServerStatus("ready");
          setWakeSeconds(0);
          return true;
        }
      } catch {
        // still waking
      }
      await new Promise((r) => setTimeout(r, 3500));
    }
    return false;
  };

  const switchMode = (next: Mode, prefillIdentifier?: string) => {
    setMode(next);
    setError(null);
    setSuggestRegister(false);
    if (next === "register" && prefillIdentifier) {
      if (prefillIdentifier.includes("@")) {
        setEmail(prefillIdentifier.trim());
      } else {
        setUsername(prefillIdentifier.trim());
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuggestRegister(false);
    cancelAutoLoginRef.current = false;
    setSubmitting(true);
    const attemptLogin = () =>
      apiFetch<{ user: UserProfile }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password: loginPassword,
        }),
      });
    try {
      let res: { user: UserProfile };
      try {
        res = await attemptLogin();
      } catch (firstErr) {
        if (
          firstErr instanceof ApiError &&
          (firstErr.code === "BACKEND_WAKING" || firstErr.status === 502 || firstErr.status === 503 || firstErr.status === 504)
        ) {
          const awake = await waitForBackendReady();
          if (!awake) {
            throw firstErr;
          }
          res = await attemptLogin();
        } else {
          throw firstErr;
        }
      }
      setUser(res.user);
      router.replace("/");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.code === "USER_NOT_FOUND") {
          setSuggestRegister(true);
        }
      } else {
        setError("Could not connect to server. Please try again in a moment.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuggestRegister(false);

    if (regPassword !== confirmPassword) {
      setError("Passwords do not match. Please re-enter them carefully.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: UserProfile }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          fullName: fullName.trim(),
          username: username.trim(),
          email: email.trim(),
          password: regPassword,
          examTrack: track,
          targetBand: Number(targetBand) || 8.0,
          dailyHours: Number(dailyHours) || 6.5,
          examDate: "2027-01-06",
        }),
      });
      setUser(res.user);
      router.replace("/");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not connect to server. Please try again in a moment.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full h-11 px-3.5 rounded-lg bg-[#0B0D12] border border-[#232A38] text-[14px] text-white placeholder:text-slate-500 outline-none transition focus:border-[#1D6FF2] focus:ring-2 focus:ring-[#1D6FF2]/25";

  return (
    <div className="min-h-screen w-full bg-[#000000] text-white flex items-center justify-center p-0 sm:p-5 lg:p-8 safe-top safe-bottom">
      {/* Main Jobpilot-inspired Pitch-Black Split Card */}
      <div className="w-full max-w-[1120px] min-h-screen sm:min-h-[680px] bg-[#06070A] sm:rounded-2xl sm:border sm:border-[#1E2532] overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-[0_30px_100px_rgba(0,0,0,0.85)]">
        {/* LEFT COLUMN — Auth Form */}
        <section className="flex flex-col justify-center px-6 py-8 sm:px-10 lg:px-12 lg:border-r lg:border-[#1E2532] order-2 lg:order-1">
          {/* Logo Mark */}
          <div className="flex items-center gap-2.5 mb-7">
            <div className="h-9 w-9 rounded-lg bg-[#1D6FF2] flex items-center justify-center font-extrabold text-sm text-white shadow-[0_0_24px_rgba(29,111,242,0.45)]">
              8+
            </div>
            <span className="text-[19px] font-bold tracking-tight text-white">
              IELTS Mastery
            </span>
          </div>

          <h1 className="text-[28px] sm:text-[31px] font-bold tracking-tight text-white leading-tight mb-5">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h1>

          {/* Mode Segmented Blue Pill Tabs (Login / Create Account) */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B0D12] border border-[#1E2532] mb-5">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`h-10 rounded-lg text-[13px] font-semibold transition-all ${
                mode === "login"
                  ? "bg-[#1D6FF2] text-white shadow-[0_4px_16px_rgba(29,111,242,0.35)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`h-10 rounded-lg text-[13px] font-semibold transition-all ${
                mode === "register"
                  ? "bg-[#1D6FF2] text-white shadow-[0_4px_16px_rgba(29,111,242,0.35)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Gentle Backend Status Notice when free-tier container is waking */}
          {serverStatus === "waking" && !error && (
            <div className="mb-4 rounded-xl border border-amber-500/35 bg-amber-950/35 px-3.5 py-2.5 text-[12px] text-amber-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-amber-400" />
                <span>
                  {submitting
                    ? `Waking server (${wakeSeconds}s) — signing you in automatically…`
                    : `Server is waking up (${wakeSeconds}s) — we'll notify you as soon as it's ready.`}
                </span>
              </div>
              {submitting && (
                <button
                  type="button"
                  onClick={() => {
                    cancelAutoLoginRef.current = true;
                    setSubmitting(false);
                  }}
                  className="text-[11px] font-semibold text-amber-300 hover:text-white underline shrink-0"
                >
                  Cancel
                </button>
              )}
            </div>
          )}

          {/* Error / Unregistered Account Prompt */}
          {error && (
            <div
              className={`mb-4 rounded-xl border p-3.5 text-[13px] flex flex-col gap-2.5 ${
                suggestRegister
                  ? "bg-[#0B1730] border-[#1D6FF2]/60 text-blue-100"
                  : "bg-rose-950/50 border-rose-500/40 text-rose-200"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    suggestRegister ? "text-[#60A5FA]" : "text-rose-400"
                  }`}
                />
                <span className="leading-snug">{error}</span>
              </div>
              {suggestRegister && (
                <button
                  type="button"
                  onClick={() => switchMode("register", identifier)}
                  className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D6FF2] hover:bg-[#1A63DB] text-white text-xs font-semibold transition active:scale-95"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Register this account instead
                </button>
              )}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-300 mb-1.5">
                  Email address or username
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter email or username"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((s) => !s)}
                    aria-label={showLoginPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 mt-2 rounded-lg bg-[#1D6FF2] hover:bg-[#1A63DB] disabled:opacity-60 text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition active:scale-[0.99] shadow-[0_8px_24px_rgba(29,111,242,0.3)]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-center text-[13px] text-slate-400 pt-3">
                Don&apos;t have an account yet?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("register", identifier)}
                  className="text-[#3B82F6] hover:text-[#60A5FA] font-semibold transition"
                >
                  Create Account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              {/* Academic / General Track Switcher (matches Candidate / Employer in reference) */}
              <div className="grid grid-cols-2 rounded-lg border border-[#232A38] bg-[#0B0D12] overflow-hidden p-0.5">
                <button
                  type="button"
                  onClick={() => setTrack("ACADEMIC")}
                  className={`h-9 rounded-md text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                    track === "ACADEMIC"
                      ? "bg-[#1D6FF2] text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Academic</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTrack("GENERAL")}
                  className={`h-9 rounded-md text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                    track === "GENERAL"
                      ? "bg-[#1D6FF2] text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  <span>General</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-300 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-300 mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showRegPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((s) => !s)}
                    aria-label={showRegPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-300 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter password again"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((s) => !s)}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-slate-300 mb-1">
                    Target Band
                  </label>
                  <select
                    value={targetBand}
                    onChange={(e) => setTargetBand(e.target.value)}
                    className={inputClass}
                  >
                    <option value="7.0">Band 7.0</option>
                    <option value="7.5">Band 7.5</option>
                    <option value="8.0">Band 8.0</option>
                    <option value="8.5">Band 8.5</option>
                    <option value="9.0">Band 9.0</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-300 mb-1">
                    Daily Goal (hrs)
                  </label>
                  <select
                    value={dailyHours}
                    onChange={(e) => setDailyHours(e.target.value)}
                    className={inputClass}
                  >
                    <option value="2.0">2.0 hrs/day</option>
                    <option value="3.5">3.5 hrs/day</option>
                    <option value="5.0">5.0 hrs/day</option>
                    <option value="6.5">6.5 hrs/day</option>
                    <option value="8.0">8.0 hrs/day</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 mt-1 rounded-lg bg-[#1D6FF2] hover:bg-[#1A63DB] disabled:opacity-60 text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition active:scale-[0.99] shadow-[0_8px_24px_rgba(29,111,242,0.3)]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account…</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-center text-[13px] text-slate-400 pt-2">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="text-[#3B82F6] hover:text-[#60A5FA] font-semibold transition"
                >
                  Login
                </button>
              </p>
            </form>
          )}

          <p className="text-[11px] text-slate-500 text-center mt-5 leading-relaxed">
            Your account, scores, study plan, saved words &amp; active timer are saved securely in PostgreSQL — never in local storage.
          </p>
        </section>

        {/* RIGHT COLUMN — Glowing Blue Cosmic Ring + Animated IELTS Student + Quote Card */}
        <section className="relative bg-[#03040A] flex flex-col items-center justify-between px-6 py-8 sm:px-10 sm:py-10 overflow-hidden order-1 lg:order-2 border-b border-[#1E2532] lg:border-b-0">
          {/* Subtle top badge */}
          <div className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0A1326] border border-[#1E3A8A]/60 text-[11px] font-semibold text-blue-200 self-center lg:self-end">
            <Sparkles className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>203+ Tests · 100 BBC Audios · AI Coach Aria</span>
          </div>

          {/* Center Animated Student Inside Glowing Blue Ring */}
          <div className="relative z-10 my-6 lg:my-2 flex items-center justify-center">
            <IeltsStudyHalo />
          </div>

          {/* Bottom Motivational Quote Card (matches reference placement & border) */}
          <div className="relative z-10 w-full max-w-[400px] rounded-xl border border-[#1E2532] bg-[#060913]/85 backdrop-blur-sm p-5">
            <p className="text-[14px] leading-relaxed text-slate-200 font-normal">
              &ldquo;Consistent daily practice with real BBC listening packs, timed mock tests, and Coach Aria turned my Band 6.5 baseline into a confident Band 8.0+ sprint.&rdquo;
            </p>
            <div className="mt-4">
              <div className="text-[13.5px] font-bold text-white">Coach Aria</div>
              <div className="text-[12px] text-slate-400">
                Personal IELTS Band 8+ Score Assistant
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
