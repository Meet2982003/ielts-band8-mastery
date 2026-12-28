"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  Sparkles,
  Target,
  TrendingUp,
  Layers,
  Award,
} from "lucide-react";
import {
  apiFetch,
  DashboardData,
  formatBand,
  sectionMeta,
} from "@/lib/api";
import ScoreTrendChart from "@/components/ScoreTrendChart";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setError(null);
      const d = await apiFetch<DashboardData>("/api/dashboard");
      setData(d);
    } catch {
      setError("Could not connect to the Java backend API. Make sure Spring Boot is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleTask = async (taskId: number) => {
    try {
      await apiFetch(`/api/study-plan/tasks/${taskId}/toggle`, { method: "PATCH" });
      await load();
    } catch {
      // silent fallback
    }
  };

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-44 rounded-3xl bg-slate-200/70" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl bg-white border border-rose-200 p-6 shadow-card">
        <h2 className="font-bold text-lg text-rose-700">Backend Connection Needed</h2>
        <p className="text-sm text-slate-600 mt-1">{error}</p>
        <button
          onClick={() => {
            setLoading(true);
            load();
          }}
          className="mt-4 px-4 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold active:scale-95 transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const sectionCards = [
    { key: "LISTENING", label: "Listening", icon: Headphones, sub: `${data.catalogCounts.LISTENING || 100} BBC Audio Packs`, color: "text-sky-600", bg: "bg-sky-50" },
    { key: "READING", label: "Reading", icon: BookOpen, sub: `${data.catalogCounts.READING || 30} Academic Passages`, color: "text-emerald-600", bg: "bg-emerald-50" },
    { key: "WRITING", label: "Writing", icon: PenTool, sub: `${data.catalogCounts.WRITING || 30} Task 1 & 2 Prompts`, color: "text-violet-600", bg: "bg-violet-50" },
    { key: "SPEAKING", label: "Speaking", icon: Mic, sub: `${data.catalogCounts.SPEAKING || 28} Cue Cards & Mic`, color: "text-amber-600", bg: "bg-amber-50" },
  ];

  const circumference = 2 * Math.PI * 34;
  const ringOffset = circumference - (data.readinessPercent / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Hero Sprint Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-brand text-white p-5 sm:p-7 shadow-card">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-14 h-44 w-44 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/12 border border-white/15">
                <Target className="w-3.5 h-3.5 text-emerald-300" />
                Band {data.targetBand.toFixed(1)}+ Target
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/25">
                <Flame className="w-3.5 h-3.5" />
                {data.daysRemaining} Days Left · Jan 6, 2027
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Ready for Band {data.targetBand.toFixed(1)}, {data.profile.studentName}?
              </h1>
              <p className="text-sm text-indigo-100/85 mt-1.5 leading-relaxed">
                Auto-calibrated sprint: <strong className="text-white">{data.recommendedDailyHours} hrs/day</strong> across{" "}
                <strong className="text-white">{data.catalogCounts.TOTAL || 128} tests & drills</strong>. Your #1 priority right now is{" "}
                <strong className="text-emerald-300">{sectionMeta(data.weakestSection).label}</strong>.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href={data.recommendedNextTest ? `/tests/${data.recommendedNextTest.id}` : "/mocks"}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-950 font-bold text-sm hover:bg-indigo-50 active:scale-95 transition shadow-sm"
              >
                <span>Start Priority Drill</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/coach"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 active:scale-95 transition"
              >
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span>Ask Coach Aria</span>
              </Link>
            </div>
          </div>

          {/* Readiness Ring */}
          <div className="flex items-center gap-4 sm:flex-col sm:items-center sm:gap-2 bg-white/10 border border-white/15 rounded-2xl p-4 sm:min-w-[148px] shrink-0">
            <div className="relative h-20 w-20">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" stroke="rgba(255,255,255,0.18)" strokeWidth="7" fill="none" />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  stroke="#34D399"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold tabular-nums leading-none">
                  {formatBand(data.currentOverallBand)}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-200 mt-0.5">
                  Est. Band
                </span>
              </div>
            </div>
            <div className="sm:text-center">
              <div className="text-xs font-bold text-emerald-300 tabular-nums">
                {data.readinessPercent}% Ready
              </div>
              <div className="text-[11px] text-indigo-200">
                {data.totalAttempts} attempts · {data.planCompletedTasks}/{data.planTotalTasks} tasks
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LRWS Section Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 min-w-0">
        {sectionCards.map(({ key, label, icon: Icon, sub, color, bg }) => {
          const band = data.sectionBands[key] || 0;
          const attempts = data.sectionAttempts[key] || 0;
          const isWeakest = data.weakestSection === key;
          const gap = band > 0 ? Math.max(0, data.targetBand - band) : data.targetBand;

          return (
            <Link
              key={key}
              href={`/practice?section=${key}`}
              className="group min-w-0 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card hover:border-brand/40 transition active:scale-[0.98]"
            >
              <div className="flex items-start justify-between">
                <div className={`h-10 w-10 rounded-xl ${bg} ${color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                {isWeakest && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    Focus
                  </span>
                )}
              </div>
              <div className="mt-3">
                <div className="text-xs font-semibold text-muted">{label}</div>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl font-extrabold text-ink tabular-nums">
                    {formatBand(band)}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {band > 0 ? (gap === 0 ? "Target hit" : `-${gap.toFixed(1)} gap`) : "Untested"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
                  <span className="truncate">{sub}</span>
                  <span className="font-semibold text-slate-400 shrink-0 ml-1">{attempts}×</span>
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Main 2-column grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's Sprint Tasks */}
        <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-extrabold text-base text-ink">Today&apos;s Sprint</h2>
              <p className="text-xs text-muted mt-0.5">
                {data.planCompletedTasks} of {data.planTotalTasks} total sprint tasks done ({data.planProgressPercent}%)
              </p>
            </div>
            <Link
              href="/plan"
              className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1"
            >
              Full Plan <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {data.todaysTasks.map((task) => {
              const meta = sectionMeta(task.section);
              return (
                <div
                  key={task.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border transition ${
                    task.completed
                      ? "bg-emerald-50/40 border-emerald-200/70"
                      : "bg-slate-50/60 border-slate-200/70 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-mastery active:scale-90 transition"
                    aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-mastery" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${meta.bg} ${meta.text}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[11px] font-medium text-muted inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {task.durationMinutes}m
                      </span>
                    </div>
                    <div
                      className={`text-sm font-semibold mt-1 leading-snug ${
                        task.completed ? "line-through text-slate-400" : "text-ink"
                      }`}
                    >
                      {task.title}
                    </div>
                    <p className="text-[11px] text-muted mt-0.5 line-clamp-1">{task.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Score Trend Chart + Quick Stats */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-extrabold text-base text-ink flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-brand" />
                  Band Score Trajectory
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Tracking your climb to Band {data.targetBand.toFixed(1)}+
                </p>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-mastery-soft text-mastery">
                {data.totalMinutesPracticed} min logged
              </span>
            </div>
            <ScoreTrendChart data={data.scoreTrend} targetBand={data.targetBand} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/mocks"
              className="rounded-2xl bg-indigo-50/80 border border-indigo-200/80 p-4 hover:border-brand/50 transition active:scale-[0.98]"
            >
              <Layers className="w-5 h-5 text-brand" />
              <div className="font-extrabold text-lg text-ink mt-2 tabular-nums">
                {data.catalogCounts.FULL_MOCK || 10} Mocks
              </div>
              <div className="text-xs text-slate-600">164-min official format</div>
            </Link>
            <Link
              href="/vocabulary"
              className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 p-4 hover:border-mastery/50 transition active:scale-[0.98]"
            >
              <Award className="w-5 h-5 text-mastery" />
              <div className="font-extrabold text-lg text-ink mt-2 tabular-nums">
                {data.vocabMastered}/{data.vocabTotal}
              </div>
              <div className="text-xs text-slate-600">Band 8+ vocab mastered</div>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Attempts */}
      {data.recentAttempts.length > 0 && (
        <section className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
          <h2 className="font-extrabold text-base text-ink mb-3">Recent Scores</h2>
          <div className="divide-y divide-slate-100">
            {data.recentAttempts.map((a) => {
              const meta = sectionMeta(a.section);
              return (
                <Link
                  key={a.id}
                  href={`/tests/${a.testId}`}
                  className="flex items-center justify-between gap-3 py-3 hover:bg-slate-50/60 -mx-2 px-2 rounded-xl transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${meta.bg} ${meta.text}`}>
                        {meta.label}
                      </span>
                      <span className="text-sm font-semibold text-ink truncate">{a.testTitle}</span>
                    </div>
                    <div className="text-[11px] text-muted mt-0.5">
                      Score {a.scoreRaw}/{a.maxRaw} · {Math.round(a.durationSeconds / 60)} min
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className={`text-lg font-extrabold tabular-nums ${a.estimatedBand >= data.targetBand ? "text-mastery" : "text-brand"}`}>
                      {a.estimatedBand.toFixed(1)}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Band</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
