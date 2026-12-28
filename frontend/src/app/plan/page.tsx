"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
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
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Eye,
  EyeOff,
  ListFilter,
} from "lucide-react";
import {
  apiFetch,
  sectionMeta,
  StudyPlanDay,
  VocabItem,
} from "@/lib/api";
import { VOCAB_ENRICHMENT } from "@/lib/vocabEnrichment";

function PlanContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"plan" | "vocab">(
    searchParams.get("tab") === "vocab" ? "vocab" : "plan"
  );
  const [days, setDays] = useState<StudyPlanDay[]>([]);
  const [stats, setStats] = useState({ totalTasks: 0, completedTasks: 0 });
  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [topicFilter, setTopicFilter] = useState("ALL");
  const [vocabIdx, setVocabIdx] = useState(0);
  const [flipped, setFlipped] = useState(true);
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    setTab(searchParams.get("tab") === "vocab" ? "vocab" : "plan");
  }, [searchParams]);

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

  const topics = useMemo(() => {
    const unique = Array.from(new Set(vocab.map((v) => v.topic))).sort();
    return ["ALL", ...unique];
  }, [vocab]);

  const filteredVocab = useMemo(() => {
    if (topicFilter === "ALL") return vocab;
    return vocab.filter((v) => v.topic === topicFilter);
  }, [vocab, topicFilter]);

  useEffect(() => {
    setVocabIdx(0);
  }, [topicFilter]);

  const toggleTask = async (id: number) => {
    await apiFetch(`/api/study-plan/tasks/${id}/toggle`, { method: "PATCH" });
    await loadPlan();
  };

  const reviewCard = async (knewIt: boolean) => {
    const card = filteredVocab[vocabIdx];
    if (!card) return;
    await apiFetch(`/api/vocabulary/${card.id}/review`, {
      method: "POST",
      body: JSON.stringify({ knewIt }),
    });
    setVocabIdx((i) => (i + 1) % Math.max(1, filteredVocab.length));
    await loadVocab();
  };

  const openSlug = async (slug: string) => {
    const t = await apiFetch<{ id: number }>(`/api/tests/slug/${slug}`);
    window.location.href = `/tests/${t.id}`;
  };

  const pct = stats.totalTasks ? Math.round((stats.completedTasks * 100) / stats.totalTasks) : 0;
  const activeCard = filteredVocab[vocabIdx];
  const extra = activeCard ? VOCAB_ENRICHMENT[activeCard.word] : undefined;
  const examples = extra?.examples?.length
    ? extra.examples
    : activeCard
    ? [{ context: activeCard.topic, sentence: activeCard.exampleSentence }]
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            {tab === "vocab" ? "Band 8+ Vocabulary Lab" : "9-Day Band 8+ Sprint"}
          </h1>
          <p className="text-sm text-muted mt-1">
            {tab === "vocab"
              ? `${vocab.length} academic words with meanings, synonyms, usage tips & 5–6 IELTS examples each.`
              : `Dec 28, 2026 → Jan 5, 2027 · Exam Day Jan 6 · ${stats.completedTasks}/${stats.totalTasks} tasks done (${pct}%)`}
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
        <div className="space-y-4">
          {/* Topic Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {topics.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopicFilter(t)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition active:scale-95 ${
                  topicFilter === t
                    ? "bg-brand text-white border-brand shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                {t === "ALL" ? `All (${vocab.length})` : t}
              </button>
            ))}
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {/* Top controls row */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-bold text-muted">
                <span>Word {vocabIdx + 1} of {filteredVocab.length}</span>
                <span>·</span>
                <span className="text-mastery">Mastery Lv. {activeCard.masteryLevel}/5</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-brand transition active:scale-95"
                >
                  {flipped ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {flipped ? "Quiz Mode (Hide)" : "Show Details"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowList((s) => !s)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl bg-brand-soft text-brand hover:bg-indigo-100 transition active:scale-95"
                >
                  <ListFilter className="w-3.5 h-3.5" />
                  {showList ? "Hide List" : "Browse All"}
                </button>
              </div>
            </div>

            {/* Optional quick-jump word browser */}
            {showList && (
              <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-card max-h-56 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
                {filteredVocab.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setVocabIdx(idx);
                      setFlipped(true);
                      setShowList(false);
                    }}
                    className={`text-left px-2.5 py-2 rounded-xl text-xs font-semibold transition truncate ${
                      idx === vocabIdx
                        ? "bg-brand text-white"
                        : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item.word}
                  </button>
                ))}
              </div>
            )}

            {/* Main Vocabulary Card */}
            <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-card space-y-5">
              {/* Word Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-brand-soft text-brand">
                      Band {activeCard.bandLevel}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {activeCard.topic}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70">
                      {activeCard.partOfSpeech}
                    </span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
                    {activeCard.word}
                  </h2>
                  <p className="text-sm text-muted mt-1">{activeCard.phonetic}</p>
                </div>

                {/* Prev / Next arrows */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setVocabIdx((i) => (i - 1 + filteredVocab.length) % filteredVocab.length)}
                    className="h-10 w-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition"
                    aria-label="Previous word"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setVocabIdx((i) => (i + 1) % filteredVocab.length)}
                    className="h-10 w-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition"
                    aria-label="Next word"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {!flipped ? (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="w-full py-12 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 text-center space-y-2 hover:bg-indigo-50/70 transition"
                >
                  <RotateCw className="w-5 h-5 text-brand mx-auto" />
                  <div className="text-sm font-bold text-brand">
                    Tap to reveal Meaning, Synonyms & {examples.length} Examples
                  </div>
                  <div className="text-xs text-muted">
                    Try recalling the meaning and making 1 sentence first!
                  </div>
                </button>
              ) : (
                <div className="space-y-5 pt-2 border-t border-slate-100">
                  {/* Meaning */}
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                      Meaning
                    </div>
                    <p className="text-base sm:text-[17px] font-bold text-ink leading-snug">
                      {extra?.meaning || activeCard.definition}
                    </p>
                  </div>

                  {/* Collocation & Usage Tip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-brand-soft/70 border border-indigo-200/70 p-3.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-brand">
                        High-Score Collocation
                      </div>
                      <p className="text-sm font-bold text-brand-dark mt-1">
                        &ldquo;{activeCard.collocation}&rdquo;
                      </p>
                    </div>

                    {extra?.usageTip && (
                      <div className="rounded-2xl bg-amber-50/70 border border-amber-200/70 p-3.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 inline-flex items-center gap-1">
                          <Lightbulb className="w-3 h-3" /> Where & How to Use
                        </div>
                        <p className="text-xs font-medium text-amber-950 mt-1 leading-relaxed">
                          {extra.usageTip}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Synonyms & Antonyms */}
                  {extra && (
                    <div className="space-y-3">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                          Synonyms ({extra.synonyms.length})
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {extra.synonyms.map((syn) => (
                            <span
                              key={syn}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80"
                            >
                              {syn}
                            </span>
                          ))}
                        </div>
                      </div>

                      {extra.antonyms.length > 0 && (
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
                            Opposite Words (Antonyms)
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {extra.antonyms.map((ant) => (
                              <span
                                key={ant}
                                className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80"
                              >
                                {ant}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 5–6 Contextual Usage Examples */}
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2.5">
                      Real Usage Examples ({examples.length})
                    </div>
                    <div className="space-y-2.5">
                      {examples.map((ex, i) => (
                        <div
                          key={i}
                          className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-start gap-3"
                        >
                          <span className="h-6 w-6 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-brand flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                            {i + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-100/70 text-brand mb-1">
                              {ex.context}
                            </span>
                            <p className="text-sm text-slate-800 leading-relaxed">
                              {ex.sentence}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Spaced Repetition Buttons */}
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

            <div className="flex items-center justify-center gap-4 text-xs font-semibold">
              <Link href="/grammar" className="text-brand hover:underline">
                Practice Grammar & Tenses →
              </Link>
              <Link href="/practice?section=WRITING" className="text-slate-600 hover:underline">
                Use in Writing Task 2 →
              </Link>
            </div>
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
