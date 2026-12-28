"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  CalendarCheck,
  BookMarked,
  RotateCw,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import {
  apiFetch,
  sectionMeta,
  StudyPlanDay,
  VocabItem,
} from "@/lib/api";

function PlanContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"plan" | "vocab">(
    searchParams.get("tab") === "vocab" ? "vocab" : "plan"
  );
  const [days, setDays] = useState<StudyPlanDay[]>([]);
  const [stats, setStats] = useState({ totalTasks: 0, completedTasks: 0 });
  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [vocabIdx, setVocabIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const loadPlan = async () => {
    const res = await apiFetch<{ days: StudyPlanDay[]; totalTasks: number; completedTasks: number }>(
      "/api/study-plan"
    );
    setDays(res.days);
    setStats({ totalTasks: res.totalTasks, completedTasks: res.completedTasks });
  };

  const loadVocab = async () => {
    const res = await apiFetch<VocabItem[]>("/api/vocabulary");
    setVocab(res);
  };

  useEffect(() => {
    loadPlan().catch(() => {});
    loadVocab().catch(() => {});
  }, []);

  const toggleTask = async (id: number) => {
    await apiFetch(`/api/study-plan/tasks/${id}/toggle`, { method: "PATCH" });
    await loadPlan();
  };

  const reviewCard = async (knewIt: boolean) => {
    const card = vocab[vocabIdx];
    if (!card) return;
    await apiFetch(`/api/vocabulary/${card.id}/review`, {
      method: "POST",
      body: JSON.stringify({ knewIt }),
    });
    setFlipped(false);
    setVocabIdx((i) => (i + 1) % vocab.length);
    await loadVocab();
  };

  const openSlug = async (slug: string) => {
    const t = await apiFetch<{ id: number }>(`/api/tests/slug/${slug}`);
    window.location.href = `/tests/${t.id}`;
  };

  const pct = stats.totalTasks ? Math.round((stats.completedTasks * 100) / stats.totalTasks) : 0;
  const activeCard = vocab[vocabIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            9-Day Band 8+ Sprint
          </h1>
          <p className="text-sm text-muted mt-1">
            Dec 28, 2026 → Jan 5, 2027 · Exam Day Jan 6 · {stats.completedTasks}/{stats.totalTasks} tasks done ({pct}%)
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/70 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setTab("plan")}
            className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              tab === "plan" ? "bg-white text-ink shadow-sm" : "text-slate-600"
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" /> Study Plan
          </button>
          <button
            type="button"
            onClick={() => setTab("vocab")}
            className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              tab === "vocab" ? "bg-white text-ink shadow-sm" : "text-slate-600"
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" /> Vocab ({vocab.length})
          </button>
        </div>
      </div>

      {tab === "plan" && (
        <div className="space-y-4">
          {/* Progress Bar */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-card">
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-ink">Overall Sprint Completion</span>
              <span className="text-mastery tabular-nums">{pct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand to-mastery transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {days.map((day) => {
            const hrs = (day.totalMinutes / 60).toFixed(1);
            return (
              <div
                key={day.dayNumber}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-card space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-brand">
                      {day.date} · {hrs} hrs planned
                    </div>
                    <h2 className="font-extrabold text-base text-ink mt-0.5">{day.phaseTitle}</h2>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 tabular-nums shrink-0">
                    {day.completedCount}/{day.totalCount}
                  </span>
                </div>

                <div className="space-y-2">
                  {day.tasks.map((task) => {
                    const meta = sectionMeta(task.section);
                    return (
                      <div
                        key={task.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition ${
                          task.completed
                            ? "bg-emerald-50/40 border-emerald-200/70"
                            : "bg-slate-50/60 border-slate-200/70"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleTask(task.id)}
                          className="mt-0.5 shrink-0 text-slate-400 hover:text-mastery active:scale-90 transition"
                        >
                          {task.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-mastery" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${meta.bg} ${meta.text}`}>
                              {meta.label}
                            </span>
                            <span className="text-[11px] text-muted inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {task.durationMinutes}m
                            </span>
                            {task.priority === "CRITICAL" && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700">
                                Critical
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-sm font-semibold mt-1 ${
                              task.completed ? "line-through text-slate-400" : "text-ink"
                            }`}
                          >
                            {task.title}
                          </div>
                          <p className="text-[11px] text-muted mt-0.5">{task.description}</p>
                        </div>
                        {task.recommendedTestSlug && (
                          <button
                            type="button"
                            onClick={() => openSlug(task.recommendedTestSlug!)}
                            className="shrink-0 h-9 px-3 rounded-xl bg-brand-soft text-brand text-xs font-bold inline-flex items-center gap-1 hover:bg-indigo-100 active:scale-95 transition"
                          >
                            Open <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "vocab" && activeCard && (
        <div className="max-w-xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-muted">
            <span>Card {vocabIdx + 1} of {vocab.length}</span>
            <span>Mastery Lv. {activeCard.masteryLevel}/5</span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[260px] rounded-3xl bg-white border border-slate-200 p-7 shadow-card text-center flex flex-col items-center justify-center gap-3 active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-brand-soft text-brand">
                Band {activeCard.bandLevel}
              </span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {activeCard.topic}
              </span>
            </div>

            {!flipped ? (
              <>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
                  {activeCard.word}
                </h2>
                <p className="text-sm text-muted">
                  {activeCard.phonetic} · <em>{activeCard.partOfSpeech}</em>
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                  <RotateCw className="w-3.5 h-3.5" /> Tap to reveal definition & collocation
                </span>
              </>
            ) : (
              <div className="space-y-3 text-left w-full">
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted">Definition</div>
                  <p className="text-base font-bold text-ink mt-0.5">{activeCard.definition}</p>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-brand">High-Score Collocation</div>
                  <p className="text-sm font-semibold text-brand mt-0.5">&ldquo;{activeCard.collocation}&rdquo;</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-[10px] font-bold uppercase text-muted">Band 8+ Example</div>
                  <p className="text-sm text-slate-700 mt-0.5 leading-relaxed">
                    {activeCard.exampleSentence}
                  </p>
                </div>
              </div>
            )}
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => reviewCard(false)}
              className="h-12 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-95 transition"
            >
              <ThumbsDown className="w-4 h-4" /> Review Again
            </button>
            <button
              type="button"
              onClick={() => reviewCard(true)}
              className="h-12 rounded-2xl bg-mastery text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm active:scale-95 transition"
            >
              <ThumbsUp className="w-4 h-4" /> Mastered
            </button>
          </div>
          <div className="text-center">
            <Link href="/practice?section=WRITING" className="text-xs font-semibold text-brand hover:underline">
              Use these words in a timed Writing Task 2 →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PlanPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />}>
      <PlanContent />
    </Suspense>
  );
}
