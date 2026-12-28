"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  BookOpen,
  Sparkles,
  HelpCircle,
  Layers,
  Target,
  RotateCcw,
  Lightbulb,
  Flame,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import {
  GRAMMAR_QUIZ,
  GrammarQuestion,
  GrammarQuizCategory,
  QUESTION_RULES,
  STRUCTURE_LESSONS,
  TENSE_LESSONS,
} from "@/lib/grammarData";
import {
  ALL_TENSES_QUESTION_TABLE,
  EXPANDED_WORD_FAMILIES,
  FOUNDATIONS_CARDS,
  IRREGULAR_VERBS,
  TEN_WORD_CREATION_TYPES,
  TENSE_COMPARISONS,
  TENSE_SPELLING_RULES,
  WH_WORD_GUIDE,
} from "@/lib/grammarDeepData";

type MainTab = "tenses" | "words" | "questions" | "foundations" | "practice";

const TABS: { key: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "tenses", label: "12 Tenses", icon: BookOpen },
  { key: "words", label: "10 Word Creation Types", icon: Layers },
  { key: "questions", label: "Question Creation", icon: HelpCircle },
  { key: "foundations", label: "Foundations & Band 8", icon: GraduationCap },
  { key: "practice", label: "Practice Arena", icon: Target },
];

const QUIZ_FILTERS: { key: "ALL" | GrammarQuizCategory; label: string }[] = [
  { key: "ALL", label: "All Mixed" },
  { key: "TENSES", label: "12 Tenses" },
  { key: "WORD_CREATION", label: "Word Creation" },
  { key: "QUESTIONS", label: "Questions" },
  { key: "STRUCTURES", label: "Band 8 Rules" },
  { key: "ERROR_FIX", label: "Error Fix" },
];

function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9'\s]/g, " ").replace(/\s+/g, " ").trim();
}

export default function GrammarPage() {
  const [tab, setTab] = useState<MainTab>("tenses");
  const [tenseGroup, setTenseGroup] = useState<"All" | "Present" | "Past" | "Future">("All");

  // Practice Arena State
  const [quizFilter, setQuizFilter] = useState<"ALL" | GrammarQuizCategory>("ALL");
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const visibleTenses = useMemo(() => {
    if (tenseGroup === "All") return TENSE_LESSONS;
    return TENSE_LESSONS.filter((t) => t.group === tenseGroup);
  }, [tenseGroup]);

  const isCorrectAnswer = (q: GrammarQuestion, val?: string) => {
    const clean = normalize(val || "");
    if (!clean) return false;
    if (clean === normalize(q.answer)) return true;
    return (q.acceptedAnswers || []).some((a) => normalize(a) === clean);
  };

  const quizPool = useMemo(() => {
    const base =
      quizFilter === "ALL"
        ? GRAMMAR_QUIZ
        : GRAMMAR_QUIZ.filter((q) => q.category === quizFilter);
    if (!onlyMistakes) return base;
    return base.filter((q) => checked[q.id] && !isCorrectAnswer(q, responses[q.id]));
  }, [quizFilter, onlyMistakes, checked, responses]);

  const stats = useMemo(() => {
    const totalAnswered = Object.keys(checked).length;
    const correctCount = GRAMMAR_QUIZ.filter(
      (q) => checked[q.id] && isCorrectAnswer(q, responses[q.id])
    ).length;
    const wrongCount = totalAnswered - correctCount;
    const accuracy = totalAnswered > 0 ? Math.round((correctCount * 100) / totalAnswered) : 0;
    return { totalAnswered, correctCount, wrongCount, accuracy };
  }, [checked, responses]);

  const checkQuestion = (q: GrammarQuestion, forcedVal?: string) => {
    const val = forcedVal !== undefined ? forcedVal : responses[q.id] || "";
    if (!val.trim()) return;
    if (forcedVal !== undefined) {
      setResponses((prev) => ({ ...prev, [q.id]: forcedVal }));
    }
    const alreadyChecked = checked[q.id];
    setChecked((prev) => ({ ...prev, [q.id]: true }));
    if (!alreadyChecked) {
      if (isCorrectAnswer(q, val)) {
        setStreak((s) => {
          const next = s + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
      } else {
        setStreak(0);
      }
    }
  };

  const resetQuiz = () => {
    setResponses({});
    setChecked({});
    setStreak(0);
    setOnlyMistakes(false);
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-brand text-white p-5 sm:p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              Complete Step-by-Step Grammar Course (Beginner → Band 8+)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Grammar Mastery Lab
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/85 max-w-2xl leading-relaxed">
              Every tiny detail explained properly: all <strong>12 tenses + spelling + comparisons + 24 irregular verbs</strong>, all <strong>10 types of English word creation</strong>, complete <strong>question creation</strong>, <strong>foundations (parts of speech, word order, articles, prepositions, punctuation)</strong>, and <strong>{GRAMMAR_QUIZ.length} practice drills</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTab("practice")}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-950 text-xs sm:text-sm font-bold hover:bg-indigo-50 active:scale-95 transition"
          >
            <span>Practice Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Main Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition active:scale-95 ${
              tab === key
                ? "bg-brand text-white border-brand shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
            {key === "practice" && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                  tab === "practice" ? "bg-white/20 text-white" : "bg-brand-soft text-brand"
                }`}
              >
                {GRAMMAR_QUIZ.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ============================
          TAB 1: ALL 12 TENSES (DEEP DIVE)
         ============================ */}
      {tab === "tenses" && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 flex-wrap">
            {(["All", "Present", "Past", "Future"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setTenseGroup(g)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  tenseGroup === g
                    ? "bg-slate-900 text-white"
                    : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {g === "All" ? "All 12 Tenses" : `${g} (4)`}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {visibleTenses.map((t) => {
              const badgeStyle =
                t.group === "Present"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : t.group === "Past"
                  ? "bg-sky-50 text-sky-700 border-sky-200"
                  : "bg-violet-50 text-violet-700 border-violet-200";

              return (
                <article
                  key={t.id}
                  className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-card space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-extrabold text-base text-ink">{t.name}</h2>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                      {t.group}
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5 text-xs">
                    <div className="flex gap-2">
                      <span className="font-extrabold text-emerald-700 w-4 shrink-0">+</span>
                      <span className="font-semibold text-ink">{t.formulaPos}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-extrabold text-rose-600 w-4 shrink-0">−</span>
                      <span className="text-slate-700">{t.formulaNeg}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-extrabold text-brand w-4 shrink-0">?</span>
                      <span className="text-slate-700">{t.formulaQ}</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted mb-1">
                      When to Use
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {t.whenToUse.map((u, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-brand mt-1.5 shrink-0" />
                          <span>{u}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {t.signalWords.map((sw) => (
                      <span key={sw} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {sw}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted">Examples</div>
                    {t.examples.map((ex, i) => (
                      <p key={i} className="text-xs text-slate-800 pl-2.5 border-l-2 border-indigo-200 leading-relaxed">
                        {ex}
                      </p>
                    ))}
                  </div>

                  <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 p-2.5 text-[11px] space-y-1">
                    <div className="text-rose-700">
                      <strong>✗ Avoid:</strong> {t.commonMistake.wrong}
                    </div>
                    <div className="text-emerald-800">
                      <strong>✓ Correct:</strong> {t.commonMistake.right}
                    </div>
                  </div>

                  <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-2.5 text-[11px] text-amber-950 flex items-start gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>IELTS Tip:</strong> {t.ieltsTip}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Verb Spelling Rules */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-ink">
              Essential Verb Spelling Rules (-s / -ing / -ed)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {TENSE_SPELLING_RULES.map((sr) => (
                <div key={sr.title} className="rounded-2xl bg-white border border-slate-200 p-4 shadow-card space-y-2.5">
                  <h3 className="font-bold text-sm text-ink">{sr.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{sr.rule}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {sr.examples.map((ex) => (
                      <span key={ex} className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800">
                        {ex}
                      </span>
                    ))}
                  </div>
                  {sr.exception && (
                    <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200/70">
                      Exception: {sr.exception}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Confused Tense Comparisons */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-ink">
              6 Most Confused Tense Comparisons (Side by Side)
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {TENSE_COMPARISONS.map((cmp) => (
                <div key={cmp.title} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-3">
                  <h3 className="font-extrabold text-sm text-ink">{cmp.title}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-3 space-y-1">
                      <div className="font-extrabold text-sky-800">{cmp.leftTitle}</div>
                      <p className="text-slate-600">{cmp.leftUse}</p>
                      <p className="font-semibold text-ink italic">&ldquo;{cmp.leftEx}&rdquo;</p>
                    </div>
                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3 space-y-1">
                      <div className="font-extrabold text-emerald-800">{cmp.rightTitle}</div>
                      <p className="text-slate-600">{cmp.rightUse}</p>
                      <p className="font-semibold text-ink italic">&ldquo;{cmp.rightEx}&rdquo;</p>
                    </div>
                  </div>
                  <div className="text-[11px] font-bold text-brand bg-brand-soft px-3 py-2 rounded-lg">
                    Quick Rule: {cmp.keyClue}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Irregular Verbs Table */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-3">
            <h2 className="text-lg font-extrabold text-ink">
              24 High-Yield Irregular Verbs for IELTS (V1 → V2 → V3)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[480px]">
                <thead>
                  <tr className="bg-slate-50 text-left text-[10px] font-bold uppercase tracking-wider text-muted border-b border-slate-200">
                    <th className="py-2 px-3">V1 (Base)</th>
                    <th className="py-2 px-3">V2 (Past)</th>
                    <th className="py-2 px-3">V3 (Participle)</th>
                    <th className="py-2 px-3">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {IRREGULAR_VERBS.map((v) => (
                    <tr key={v.v1} className="hover:bg-indigo-50/30">
                      <td className="py-2 px-3 font-bold text-ink">{v.v1}</td>
                      <td className="py-2 px-3 font-semibold text-sky-700">{v.v2}</td>
                      <td className="py-2 px-3 font-semibold text-brand">{v.v3}</td>
                      <td className="py-2 px-3 text-slate-600">{v.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================
          TAB 2: ALL 10 TYPES OF WORD CREATION
         ============================ */}
      {tab === "words" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 text-xs sm:text-sm text-indigo-950 leading-relaxed">
            <strong>Complete English Word Formation Guide:</strong> Learners often only study suffixes — here you get <strong>every single type of English word creation (all 10 methods)</strong>, exact spelling changes, pronunciation stress shifts, irregular Greek/Latin plurals, and IELTS exam rules!
          </div>

          <div className="space-y-4">
            {TEN_WORD_CREATION_TYPES.map((wc) => (
              <article
                key={wc.number}
                className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-card space-y-4"
              >
                <div className="flex items-start gap-3">
                  <span className="h-8 w-8 rounded-xl bg-brand text-white text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                    {wc.number}
                  </span>
                  <div>
                    <h2 className="font-extrabold text-base sm:text-lg text-ink leading-snug">
                      {wc.name}
                    </h2>
                    <p className="text-xs font-semibold text-brand mt-0.5">{wc.subtitle}</p>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {wc.howItWorks}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {wc.subRules.map((sr) => (
                    <div key={sr.label} className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
                      <div>
                        <div className="text-xs font-extrabold text-ink">{sr.label}</div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{sr.detail}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {sr.examples.map((ex) => (
                          <span key={ex} className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-800">
                            {ex}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-3 text-xs text-amber-950 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>IELTS Exam Tip:</strong> {wc.ieltsTip}
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* 18-Row Word Family Master Table */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-card space-y-3">
            <div>
              <h2 className="font-extrabold text-base text-ink">
                18 High-Frequency IELTS Word Families (Noun ↔ Verb ↔ Adj ↔ Adv)
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Rotate word forms cleanly inside paragraphs to hit Lexical Resource Band 8+!
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-slate-50 text-left text-[10px] font-bold uppercase tracking-wider text-muted border-b border-slate-200">
                    <th className="py-2.5 px-3">Noun</th>
                    <th className="py-2.5 px-3">Verb</th>
                    <th className="py-2.5 px-3">Adjective</th>
                    <th className="py-2.5 px-3">Adverb</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {EXPANDED_WORD_FAMILIES.map((row) => (
                    <tr key={row.noun} className="hover:bg-indigo-50/30 transition">
                      <td className="py-2.5 px-3 font-bold text-ink">{row.noun}</td>
                      <td className="py-2.5 px-3 text-brand font-semibold">{row.verb}</td>
                      <td className="py-2.5 px-3 text-emerald-700 font-semibold">{row.adjective}</td>
                      <td className="py-2.5 px-3 text-slate-600">{row.adverb}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================
          TAB 3: COMPLETE QUESTION CREATION
         ============================ */}
      {tab === "questions" && (
        <div className="space-y-6">
          {/* QUASM Master Formula Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-indigo-950 to-brand text-white p-5 shadow-card space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              The Golden Rule for 90% of English Questions
            </div>
            <div className="text-lg sm:text-xl font-extrabold tracking-tight">
              Q U A S M → Question Word + Auxiliary + Subject + Main Verb
            </div>
            <p className="text-xs text-indigo-100">
              Example: <strong>Why</strong> (Q) + <strong>do</strong> (A) + <strong>cities</strong> (S) + <strong>build</strong> (M) parks?
              *(Only skip A for Subject Questions like &ldquo;Who built it?&rdquo; or &ldquo;be&rdquo;-verb questions like &ldquo;Is it free?&rdquo;)*
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {QUESTION_RULES.map((qr) => (
              <div key={qr.title} className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-card space-y-3">
                <h2 className="font-extrabold text-base text-ink">{qr.title}</h2>
                <div className="rounded-xl bg-brand-soft/70 border border-indigo-200/70 p-3 text-xs font-bold text-brand-dark">
                  {qr.formula}
                </div>
                <p className="text-xs text-slate-600">{qr.whenToUse}</p>
                <div className="space-y-1.5">
                  {qr.examples.map((ex, i) => (
                    <p key={i} className="text-xs font-medium text-ink pl-2.5 border-l-2 border-emerald-400 leading-relaxed">
                      {ex}
                    </p>
                  ))}
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-3 text-[11px] text-amber-950">
                  <strong>Common Trap:</strong> {qr.trap}
                </div>
              </div>
            ))}
          </div>

          {/* Complete 12-Tense Question Table */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-3">
            <h2 className="font-extrabold text-base text-ink">
              How to Form Questions in ALL 12 Tenses
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[520px]">
                <thead>
                  <tr className="bg-slate-50 text-left text-[10px] font-bold uppercase tracking-wider text-muted border-b border-slate-200">
                    <th className="py-2.5 px-3">Tense</th>
                    <th className="py-2.5 px-3">Formula</th>
                    <th className="py-2.5 px-3">Example Question</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ALL_TENSES_QUESTION_TABLE.map((row) => (
                    <tr key={row.tense} className="hover:bg-indigo-50/30">
                      <td className="py-2.5 px-3 font-bold text-ink">{row.tense}</td>
                      <td className="py-2.5 px-3 font-semibold text-brand">{row.structure}</td>
                      <td className="py-2.5 px-3 text-slate-700">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Every Wh- Word Guide */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-3">
            <h2 className="font-extrabold text-base text-ink">
              Complete Wh- Question Words Reference
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {WH_WORD_GUIDE.map((wh) => (
                <div key={wh.word} className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                  <div className="text-sm font-extrabold text-brand">{wh.word}</div>
                  <div className="text-[11px] font-bold text-ink">{wh.asksFor}</div>
                  <p className="text-xs italic text-slate-700">&ldquo;{wh.example}&rdquo;</p>
                  <p className="text-[11px] text-muted">{wh.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================
          TAB 4: FOUNDATIONS & BAND 8 STRUCTURES
         ============================ */}
      {tab === "foundations" && (
        <div className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-ink">
              Core English Foundations (Parts of Speech, Word Order, Prepositions, Articles & Punctuation)
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {FOUNDATIONS_CARDS.map((fc) => (
                <div key={fc.title} className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-card space-y-3">
                  <div>
                    <h3 className="font-extrabold text-base text-ink">{fc.title}</h3>
                    <p className="text-xs text-muted mt-0.5">{fc.summary}</p>
                  </div>
                  <div className="space-y-2">
                    {fc.rows.map((r) => (
                      <div key={r.label} className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 text-xs">
                        <div className="flex items-baseline justify-between gap-2 flex-wrap">
                          <span className="font-extrabold text-brand">{r.label}</span>
                          <span className="text-[11px] text-slate-500">{r.detail}</span>
                        </div>
                        <p className="text-slate-800 mt-1 font-medium">{r.example}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-2.5 text-[11px] text-amber-950">
                    <strong>Tip:</strong> {fc.tip}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-ink">
              Band 8+ Advanced Sentence Structures
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {STRUCTURE_LESSONS.map((st) => (
                <div key={st.title} className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-card space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-base text-ink">{st.title}</h3>
                    <span className="shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {st.bandBoost}
                    </span>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs font-semibold text-ink">
                    {st.formula}
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{st.summary}</p>
                  <div className="space-y-1.5">
                    {st.examples.map((ex, i) => (
                      <p key={i} className="text-xs text-slate-800 pl-2.5 border-l-2 border-indigo-300 leading-relaxed">
                        {ex}
                      </p>
                    ))}
                  </div>
                  {st.mistake && (
                    <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 p-2.5 text-[11px] space-y-1">
                      <div className="text-rose-700">
                        <strong>✗ Avoid:</strong> {st.mistake.wrong}
                      </div>
                      <div className="text-emerald-800">
                        <strong>✓ Better:</strong> {st.mistake.right}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================
          TAB 5: IN-DEPTH PRACTICE ARENA
         ============================ */}
      {tab === "practice" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm text-center">
              <div className="text-[10px] font-bold uppercase text-muted">Answered</div>
              <div className="text-xl font-extrabold text-ink tabular-nums mt-0.5">
                {stats.totalAnswered}/{GRAMMAR_QUIZ.length}
              </div>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-center">
              <div className="text-[10px] font-bold uppercase text-emerald-700">Accuracy</div>
              <div className="text-xl font-extrabold text-emerald-800 tabular-nums mt-0.5">
                {stats.accuracy}%
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-center">
              <div className="text-[10px] font-bold uppercase text-amber-700 inline-flex items-center gap-1 justify-center">
                <Flame className="w-3 h-3" /> Streak
              </div>
              <div className="text-xl font-extrabold text-amber-800 tabular-nums mt-0.5">
                {streak} <span className="text-xs font-semibold text-amber-600">(best {bestStreak})</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm flex flex-col justify-center gap-1.5">
              <button
                type="button"
                onClick={() => setOnlyMistakes((m) => !m)}
                disabled={stats.wrongCount === 0}
                className={`text-[11px] font-bold py-1 px-2 rounded-lg transition disabled:opacity-40 ${
                  onlyMistakes ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                }`}
              >
                {onlyMistakes ? "Showing Mistakes" : `Review Mistakes (${stats.wrongCount})`}
              </button>
              <button
                type="button"
                onClick={resetQuiz}
                className="text-[11px] font-bold py-1 px-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 inline-flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset All
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {QUIZ_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  setQuizFilter(f.key);
                  setOnlyMistakes(false);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                  quizFilter === f.key
                    ? "bg-slate-900 text-white"
                    : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-3.5">
            {quizPool.map((q, idx) => {
              const isDone = !!checked[q.id];
              const userVal = responses[q.id] || "";
              const correct = isDone && isCorrectAnswer(q, userVal);

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl p-4 sm:p-5 border shadow-card transition ${
                    !isDone
                      ? "bg-white border-slate-200/90"
                      : correct
                      ? "bg-emerald-50/45 border-emerald-200"
                      : "bg-rose-50/45 border-rose-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="h-6 w-6 rounded-lg bg-brand-soft text-brand text-xs font-extrabold flex items-center justify-center tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {q.topic}
                      </span>
                    </div>
                    {isDone &&
                      (correct ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      ))}
                  </div>

                  <p className="text-sm font-bold text-ink leading-snug mb-3">{q.prompt}</p>

                  {q.type === "MCQ" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || []).map((opt) => {
                        const selected = userVal === opt;
                        const isRightOpt = isCorrectAnswer(q, opt);
                        let cls = "bg-slate-50 text-slate-800 border-slate-200 hover:border-brand/50";
                        if (isDone) {
                          if (isRightOpt) cls = "bg-emerald-600 text-white border-emerald-600";
                          else if (selected && !isRightOpt) cls = "bg-rose-600 text-white border-rose-600";
                          else cls = "bg-slate-50 text-slate-400 border-slate-200 opacity-75";
                        } else if (selected) {
                          cls = "bg-brand text-white border-brand";
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={isDone}
                            onClick={() => checkQuestion(q, opt)}
                            className={`text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition active:scale-[0.98] ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        disabled={isDone}
                        value={userVal}
                        onChange={(e) => setResponses((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") checkQuestion(q);
                        }}
                        placeholder="Type the exact form..."
                        className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:opacity-70"
                      />
                      {!isDone && (
                        <button
                          type="button"
                          onClick={() => checkQuestion(q)}
                          className="h-11 px-5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold active:scale-95 transition shrink-0"
                        >
                          Check Answer
                        </button>
                      )}
                    </div>
                  )}

                  {isDone && (
                    <div className="mt-3 rounded-xl bg-white/85 border border-slate-200/80 p-3 text-xs space-y-1">
                      <div className="font-bold text-ink">
                        {correct ? "Spot on!" : `Correct answer: ${q.answer}`}
                      </div>
                      <p className="text-slate-600 leading-relaxed">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
            {quizPool.length === 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
                <p className="font-bold text-ink">No mistakes to review here — great accuracy!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
