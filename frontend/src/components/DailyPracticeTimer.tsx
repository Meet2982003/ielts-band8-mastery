"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, CheckCircle2, Clock } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

const IDLE_TIMEOUT_MS = 90_000; // Pause automatically after 90s of no interaction
const DEFAULT_TARGET_SECONDS = 6.5 * 3600;

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatHMS(totalSecs: number) {
  const s = Math.max(0, Math.floor(totalSecs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function formatShortHM(totalSecs: number) {
  const s = Math.max(0, Math.floor(totalSecs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function DailyPracticeTimer() {
  const { user } = useAuth();
  const [dateKey, setDateKey] = useState(todayKey);
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [targetSeconds, setTargetSeconds] = useState(DEFAULT_TARGET_SECONDS);
  const [manualPaused, setManualPaused] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [loadedUserId, setLoadedUserId] = useState<number | null>(null);

  const lastActivityRef = useRef(Date.now());
  const activeSecondsRef = useRef(0);
  const manualPausedRef = useRef(false);
  const isVisibleRef = useRef(true);
  const dateKeyRef = useRef(dateKey);

  useEffect(() => {
    activeSecondsRef.current = activeSeconds;
  }, [activeSeconds]);

  useEffect(() => {
    manualPausedRef.current = manualPaused;
  }, [manualPaused]);

  useEffect(() => {
    isVisibleRef.current = isVisible;
  }, [isVisible]);

  useEffect(() => {
    dateKeyRef.current = dateKey;
  }, [dateKey]);

  // Load strictly from PostgreSQL per authenticated user (ZERO localStorage!)
  useEffect(() => {
    if (!user?.id) {
      setActiveSeconds(0);
      activeSecondsRef.current = 0;
      setLoadedUserId(null);
      return;
    }

    const userTarget = Math.round(Math.max(1, user.dailyHours || 6.5) * 3600);
    setTargetSeconds(userTarget);
    setActiveSeconds(0);
    activeSecondsRef.current = 0;
    setDateKey(todayKey());

    let cancelled = false;
    apiFetch<{ activeSeconds: number; targetSeconds: number }>("/api/daily-study")
      .then((res) => {
        if (cancelled) return;
        if (res.targetSeconds && res.targetSeconds >= 3600) {
          setTargetSeconds(res.targetSeconds);
        }
        const secs = Math.max(0, res.activeSeconds || 0);
        setActiveSeconds(secs);
        activeSecondsRef.current = secs;
        setLoadedUserId(user.id);
      })
      .catch(() => {
        if (!cancelled) setLoadedUserId(user.id);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.dailyHours]);

  // Track real user activity + tab visibility + window focus
  useEffect(() => {
    const markActive = () => {
      lastActivityRef.current = Date.now();
      setIsIdle(false);
    };

    const handleVisibility = () => {
      const visible = document.visibilityState === "visible";
      setIsVisible(visible);
      if (visible) {
        lastActivityRef.current = Date.now();
        setIsIdle(false);
      }
    };

    const handleFocus = () => {
      setIsVisible(true);
      lastActivityRef.current = Date.now();
      setIsIdle(false);
    };

    const handleBlur = () => {
      setIsVisible(false);
    };

    const events = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove", "input"];
    events.forEach((evt) => window.addEventListener(evt, markActive, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, markActive));
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  // Main 1-second timer tick — ONLY counts while visible, focused, active & authenticated
  useEffect(() => {
    if (!user?.id || loadedUserId !== user.id) return;

    const syncToDb = (secs: number) => {
      if (secs <= 0) return;
      apiFetch("/api/daily-study", {
        method: "POST",
        body: JSON.stringify({ activeSeconds: secs }),
      }).catch(() => {});
    };

    const flushBeacon = () => {
      if (activeSecondsRef.current > 0) {
        navigator.sendBeacon?.(
          "/api/backend/api/daily-study",
          new Blob([JSON.stringify({ activeSeconds: activeSecondsRef.current })], {
            type: "application/json",
          })
        );
      }
    };

    const tick = setInterval(() => {
      const currentToday = todayKey();
      if (currentToday !== dateKeyRef.current) {
        setDateKey(currentToday);
        dateKeyRef.current = currentToday;
        setActiveSeconds(0);
        activeSecondsRef.current = 0;
        return;
      }

      const idleMs = Date.now() - lastActivityRef.current;
      const nowIdle = idleMs >= IDLE_TIMEOUT_MS;
      setIsIdle(nowIdle);

      if (!manualPausedRef.current && isVisibleRef.current && !nowIdle) {
        const next = activeSecondsRef.current + 1;
        activeSecondsRef.current = next;
        setActiveSeconds(next);

        // Save only every 10 minutes while actively studying (lets Neon DB sleep between saves!)
        if (next % 600 === 0) {
          syncToDb(next);
        }
      }
    }, 1000);

    const onVisibilityFlush = () => {
      if (document.visibilityState === "hidden") {
        flushBeacon();
      }
    };

    const onExplicitFlush = () => {
      syncToDb(activeSecondsRef.current);
    };

    window.addEventListener("pagehide", flushBeacon);
    document.addEventListener("visibilitychange", onVisibilityFlush);
    window.addEventListener("ielts:flush-study-timer", onExplicitFlush);

    return () => {
      clearInterval(tick);
      window.removeEventListener("pagehide", flushBeacon);
      document.removeEventListener("visibilitychange", onVisibilityFlush);
      window.removeEventListener("ielts:flush-study-timer", onExplicitFlush);
      syncToDb(activeSecondsRef.current);
    };
  }, [user?.id, loadedUserId]);

  const completed = activeSeconds >= targetSeconds;
  const remaining = Math.max(0, targetSeconds - activeSeconds);
  const bonus = Math.max(0, activeSeconds - targetSeconds);
  const progressPct = Math.min(100, Math.round((activeSeconds / Math.max(1, targetSeconds)) * 100));
  const running = !manualPaused && isVisible && !isIdle;

  const statusLabel = completed
    ? "Goal Done"
    : manualPaused
    ? "Paused"
    : !isVisible
    ? "Away · Paused"
    : isIdle
    ? "Idle · Paused"
    : "Active";

  const targetHoursLabel = (targetSeconds / 3600).toFixed(targetSeconds % 3600 === 0 ? 0 : 1);

  return (
    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
      <div
        className={`flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs transition ${
          completed
            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
            : running
            ? "bg-indigo-50/80 border-indigo-200/80 text-indigo-950"
            : "bg-amber-50/85 border-amber-200 text-amber-900"
        }`}
        title={
          completed
            ? `Daily target completed (${targetHoursLabel}h)! Bonus: +${formatHMS(bonus)}`
            : `Today's active study time: ${formatShortHM(activeSeconds)} / ${targetHoursLabel}h (${progressPct}%)`
        }
      >
        {completed ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        ) : running ? (
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
        ) : (
          <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="font-extrabold tabular-nums tracking-tight whitespace-nowrap text-[11px] sm:text-xs">
            {completed ? `+${formatHMS(bonus)}` : `${formatHMS(remaining)}`}
          </span>
          <span className="hidden sm:inline text-[11px] font-semibold opacity-75 whitespace-nowrap">
            {completed ? "Done!" : "left today"}
          </span>
          <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-white/80 border border-black/5 whitespace-nowrap">
            {statusLabel}
          </span>
        </div>
      </div>

      <div className="hidden xl:flex flex-col gap-0.5 w-28 shrink-0">
        <div className="flex justify-between text-[10px] font-bold text-muted tabular-nums">
          <span>{formatShortHM(activeSeconds)} done</span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              completed ? "bg-emerald-500" : running ? "bg-brand" : "bg-amber-500"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          lastActivityRef.current = Date.now();
          setIsIdle(false);
          setManualPaused((p) => {
            const nextPaused = !p;
            // Flush current progress immediately when pausing
            if (nextPaused && activeSecondsRef.current > 0) {
              window.dispatchEvent(new Event("ielts:flush-study-timer"));
            }
            return nextPaused;
          });
        }}
        className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 active:scale-95 transition"
        aria-label={manualPaused ? "Resume daily timer" : "Pause daily timer"}
        title={manualPaused ? "Resume daily practice timer" : "Pause daily practice timer"}
      >
        {manualPaused ? (
          <Play className="w-3.5 h-3.5 fill-slate-700 ml-0.5" />
        ) : (
          <Pause className="w-3.5 h-3.5 fill-slate-700" />
        )}
      </button>

      <span className="hidden lg:inline-flex items-center gap-1 text-[11px] font-semibold text-muted shrink-0 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5" /> {targetHoursLabel}h goal
      </span>
    </div>
  );
}
