"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Timer, Headphones, BookOpen, PenTool, Mic, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { apiFetch, formatDifficulty, PracticeTestSummary } from "@/lib/api";

export default function MocksPage() {
  const [mocks, setMocks] = useState<PracticeTestSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: PracticeTestSummary[] }>("/api/tests?section=FULL_MOCK&size=50")
      .then((d) => setMocks(d.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-brand text-white p-6 shadow-card">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
          Official IELTS Timing Blueprint
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          10 Full Mock Simulations
        </h1>
        <p className="text-sm text-indigo-100/85 mt-1.5 max-w-2xl">
          Every mock replicates exact exam endurance (164 minutes total) with real BBC Listening audio, Academic Reading passages, Writing essays, and Speaking cue cards—graded into one overall Band score.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
          {[
            { label: "Listening", dur: "30 min", icon: Headphones },
            { label: "Reading", dur: "60 min", icon: BookOpen },
            { label: "Writing", dur: "60 min", icon: PenTool },
            { label: "Speaking", dur: "14 min", icon: Mic },
          ].map(({ label, dur, icon: Icon }) => (
            <div key={label} className="rounded-xl bg-white/10 border border-white/15 px-3 py-2.5 flex items-center gap-2.5">
              <Icon className="w-4 h-4 text-emerald-300 shrink-0" />
              <div>
                <div className="text-xs font-bold">{label}</div>
                <div className="text-[11px] text-indigo-200">{dur}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mocks.map((m) => (
            <Link
              key={m.id}
              href={`/tests/${m.id}`}
              className="group rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card hover:border-brand/50 transition active:scale-[0.985] flex flex-col"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-brand-soft text-brand">
                    <Timer className="w-3.5 h-3.5" /> {m.durationMinutes} min
                  </span>
                  {String(m.tags || "").includes("exam-40q") && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-lg bg-brand text-white">
                      40L + 40R Official
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {m.attempted && m.bestBand != null && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Band {m.bestBand.toFixed(1)}
                    </span>
                  )}
                  <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-100 text-slate-600">
                    {formatDifficulty(m.difficulty)}
                  </span>
                </div>
              </div>

              <h2 className="font-extrabold text-base text-ink group-hover:text-brand transition">
                {m.title}
              </h2>
              <p className="text-xs text-muted mt-1.5 leading-relaxed flex-1">{m.description}</p>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-brand">
                <span>Launch Full Simulation</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
