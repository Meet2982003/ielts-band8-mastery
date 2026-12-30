"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Pause,
  Play,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  HelpCircle,
  Mic,
  MicOff,
  Lightbulb,
  Award,
  RotateCcw,
} from "lucide-react";
import {
  apiFetch,
  formatSeconds,
  PracticeTestFull,
  QuestionItem,
  sectionMeta,
} from "@/lib/api";
import AudioPlayer from "@/components/AudioPlayer";
import WritingVisualChart from "@/components/WritingVisualChart";

interface GradingResult {
  section: string;
  scoreRaw: number;
  maxRaw: number;
  estimatedBand: number;
  accuracyPercent?: number;
  sectionBands?: Record<string, number>;
  criteria?: Record<string, number>;
  metrics?: Record<string, number>;
  strengths?: string[];
  tips?: string[];
  breakdown?: {
    id: string;
    section?: string;
    prompt: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }[];
}

// Browser SpeechRecognition typing helper
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function TestRunnerPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [test, setTest] = useState<PracticeTestFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [essayText, setEssayText] = useState("");
  const [speakingText, setSpeakingText] = useState("");
  const [notesText, setNotesText] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(1200);
  const [elapsed, setElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<GradingResult | null>(null);

  // Mobile/UX tabs
  const [readingTab, setReadingTab] = useState<"passage" | "questions">("passage");
  const [mockTab, setMockTab] = useState<"LISTENING" | "READING" | "WRITING" | "SPEAKING">("LISTENING");
  const [activePartIdx, setActivePartIdx] = useState(0);
  const [activePassageIdx, setActivePassageIdx] = useState(0);
  const [showModel, setShowModel] = useState(false);
  const [showHints, setShowHints] = useState(false);

  // Speaking timer & mic state
  const [speakingPhase, setSpeakingPhase] = useState<"idle" | "prep" | "speak">("idle");
  const [phaseSecs, setPhaseSecs] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const recogRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    apiFetch<PracticeTestFull>(`/api/tests/${params.id}`)
      .then((data) => {
        setTest(data);
        setSecondsLeft((data.durationMinutes || 20) * 60);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params?.id]);

  // Exam countdown timer
  useEffect(() => {
    if (!timerRunning || result || !test) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
      setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [timerRunning, result, test]);

  // Speaking prep/speak countdown
  useEffect(() => {
    if (speakingPhase === "idle") return;
    const t = setInterval(() => {
      setPhaseSecs((s) => {
        if (s <= 1) {
          if (speakingPhase === "prep") {
            setSpeakingPhase("speak");
            return test?.content?.speakSeconds || 120;
          }
          setSpeakingPhase("idle");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [speakingPhase, test?.content?.speakSeconds]);

  const startMic = () => {
    if (isRecording && recogRef.current) {
      recogRef.current.stop();
      setIsRecording(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setMicNote("Voice transcription isn't available in this browser view—type or dictate using your iPhone keyboard mic button!");
      return;
    }
    try {
      const recog = new SR();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = "en-GB";
      const base = speakingText ? speakingText + " " : "";
      recog.onresult = (event) => {
        let finalStr = "";
        for (let i = 0; i < event.results.length; i++) {
          finalStr += event.results[i][0].transcript + " ";
        }
        setSpeakingText((base + finalStr).trim());
      };
      recog.onerror = () => {
        setIsRecording(false);
        setMicNote("Mic permission declined or unavailable—use your iPhone keyboard dictation inside the box below.");
      };
      recog.onend = () => setIsRecording(false);
      recog.start();
      recogRef.current = recog;
      setIsRecording(true);
      setMicNote("Listening live… speak clearly at a natural Band 8 pace.");
    } catch {
      setMicNote("Could not start microphone. Use iPhone keyboard dictation or type your response.");
    }
  };

  const handleSubmit = async () => {
    if (!test || submitting) return;
    setSubmitting(true);
    setTimerRunning(false);
    if (isRecording && recogRef.current) {
      recogRef.current.stop();
      setIsRecording(false);
    }

    let submittedText = "";
    if (test.section === "WRITING") submittedText = essayText;
    else if (test.section === "SPEAKING") submittedText = speakingText;
    else if (test.section === "LISTENING") submittedText = notesText;
    else if (test.section === "FULL_MOCK") {
      submittedText = `${essayText}\n===SPEAKING===\n${speakingText}`;
    }

    try {
      const res = await apiFetch<{ attemptId: number; grading: GradingResult }>(
        `/api/tests/${test.id}/submit`,
        {
          method: "POST",
          body: JSON.stringify({
            answers,
            submittedText,
            durationSeconds: Math.max(elapsed, 15),
          }),
        }
      );
      setResult(res.grading);
      window.dispatchEvent(new Event("ielts:flush-study-timer"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  const resetAttempt = () => {
    setResult(null);
    setAnswers({});
    setSecondsLeft((test?.durationMinutes || 20) * 60);
    setElapsed(0);
    setTimerRunning(true);
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse pt-4">
        <div className="h-14 rounded-2xl bg-slate-200/70" />
        <div className="h-64 rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  if (!test) {
    return (
      <div className="rounded-2xl bg-white p-8 border border-slate-200 text-center">
        <p className="font-bold text-ink">Test not found</p>
        <Link href="/practice" className="text-brand text-sm font-semibold mt-2 inline-block">
          Back to library
        </Link>
      </div>
    );
  }

  const meta = sectionMeta(test.section);
  const c = test.content || {};
  const essayWords = essayText.trim() ? essayText.trim().split(/\s+/).length : 0;
  const speakingWords = speakingText.trim() ? speakingText.trim().split(/\s+/).length : 0;
  const lowTime = secondsLeft < 300;
  const urgentTime = secondsLeft < 60;

  const renderQuestionList = (questions: QuestionItem[], offset = 0) => (
    <div className="space-y-4">
      {questions.map((q, idx) => (
        <div
          key={q.id}
          id={`q-${q.id}`}
          className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-sm scroll-mt-36"
        >
          <div className="flex items-start gap-2.5">
            <span className="h-6 min-w-[24px] px-1.5 rounded-lg bg-brand-soft text-brand text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
              {q.number ?? offset + idx + 1}
            </span>
            <p className="text-sm font-semibold text-ink leading-snug">{q.prompt}</p>
          </div>

          <div className="mt-3 pl-8">
            {q.type === "FILL_BLANK" ? (
              <input
                type="text"
                value={answers[q.id] || ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="Type your exact answer..."
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
              />
            ) : (
              <div className={`grid gap-2 ${q.type === "TFNG" ? "grid-cols-3" : "grid-cols-1"}`}>
                {(q.options || []).map((opt) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition active:scale-[0.98] ${
                        q.type === "TFNG" ? "text-center font-bold" : ""
                      } ${
                        selected
                          ? "bg-brand text-white border-brand shadow-sm"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const listeningParts = test.section === "FULL_MOCK" ? (c.listeningParts || []) : (c.parts || []);
  const readingPassages = test.section === "FULL_MOCK" ? (c.readingPassages || []) : (c.passages || []);

  const renderQuestionNavigator = (questions: QuestionItem[], onJumpPart?: (q: QuestionItem) => void) => {
    const answeredCount = questions.filter((q) => (answers[q.id] || "").trim().length > 0).length;
    return (
      <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-ink">Question Navigator</span>
          <span className="font-bold text-brand tabular-nums">
            {answeredCount} / {questions.length} answered
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const done = (answers[q.id] || "").trim().length > 0;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  onJumpPart?.(q);
                  setTimeout(() => {
                    document.getElementById(`q-${q.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }, 60);
                }}
                className={`h-7 min-w-[28px] px-1.5 rounded-lg text-[11px] font-bold tabular-nums border transition active:scale-95 ${
                  done
                    ? "bg-brand text-white border-brand"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:border-brand/50"
                }`}
              >
                {q.number ?? idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMultiPartListening = (parts: NonNullable<typeof c.parts>) => {
    const safeIdx = Math.min(activePartIdx, parts.length - 1);
    const active = parts[safeIdx];
    const allQs = parts.flatMap((p) => p.questions || []);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {parts.map((part, idx) => {
            const partDone = (part.questions || []).filter((q) => (answers[q.id] || "").trim().length > 0).length;
            const selected = idx === safeIdx;
            return (
              <button
                key={part.partNumber}
                type="button"
                onClick={() => setActivePartIdx(idx)}
                className={`rounded-xl border px-3 py-2 text-left transition active:scale-[0.98] ${
                  selected
                    ? "bg-brand text-white border-brand shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:border-brand/40"
                }`}
              >
                <div className="text-[11px] font-extrabold">Part {part.partNumber}</div>
                <div className={`text-[10px] tabular-nums ${selected ? "text-indigo-100" : "text-muted"}`}>
                  Q{part.questionRange} · {partDone}/{part.questions.length}
                </div>
              </button>
            );
          })}
        </div>

        <AudioPlayer
          key={active.audioUrl}
          src={active.audioUrl}
          fallbackSrc={active.audioRemoteUrl}
          title={`Part ${active.partNumber}: ${active.title}`}
          source={active.audioSource || "BBC 6 Minute English (Ad-Free)"}
          accent={active.audioAccent || "British English (RP)"}
          initialDuration={active.audioDurationSeconds}
        />

        {active.contextSummary && (
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 mb-1">
              Part {active.partNumber} Context · Questions {active.questionRange}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{active.contextSummary}</p>
          </div>
        )}

        {renderQuestionList(active.questions || [])}

        {renderQuestionNavigator(allQs, (q) => {
          const pIdx = parts.findIndex((p) => (p.questions || []).some((pq) => pq.id === q.id));
          if (pIdx >= 0) setActivePartIdx(pIdx);
        })}
      </div>
    );
  };

  const renderMultiPassageReading = (passages: NonNullable<typeof c.passages>) => {
    const safeIdx = Math.min(activePassageIdx, passages.length - 1);
    const active = passages[safeIdx];
    const allQs = passages.flatMap((p) => p.questions || []);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {passages.map((p, idx) => {
            const pDone = (p.questions || []).filter((q) => (answers[q.id] || "").trim().length > 0).length;
            const selected = idx === safeIdx;
            return (
              <button
                key={p.passageNumber}
                type="button"
                onClick={() => setActivePassageIdx(idx)}
                className={`rounded-xl border px-3 py-2 text-left transition active:scale-[0.98] ${
                  selected
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300"
                }`}
              >
                <div className="text-[11px] font-extrabold">Passage {p.passageNumber}</div>
                <div className={`text-[10px] tabular-nums ${selected ? "text-emerald-100" : "text-muted"}`}>
                  Q{p.questionRange} · {pDone}/{p.questions.length}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/70 lg:hidden">
          <button
            type="button"
            onClick={() => setReadingTab("passage")}
            className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              readingTab === "passage" ? "bg-white text-ink shadow-sm" : "text-slate-600"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Passage {active.passageNumber}
          </button>
          <button
            type="button"
            onClick={() => setReadingTab("questions")}
            className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              readingTab === "questions" ? "bg-white text-ink shadow-sm" : "text-slate-600"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> Q{active.questionRange}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <article
            className={`lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-4 ${
              readingTab === "questions" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Academic Passage {active.passageNumber} · Questions {active.questionRange}
            </div>
            <h2 className="text-xl font-extrabold text-ink leading-tight">
              {active.passageTitle}
            </h2>
            <div className="space-y-4 text-[15px] leading-[1.75] text-slate-700">
              {(active.paragraphs || []).map((p, i) => (
                <p key={i}>
                  <span className="inline-block text-[10px] font-bold text-slate-400 mr-2 align-top mt-1">
                    P{i + 1}
                  </span>
                  {p}
                </p>
              ))}
            </div>
          </article>

          <div className={`lg:col-span-6 space-y-4 ${readingTab === "passage" ? "hidden lg:block" : "block"}`}>
            {renderQuestionList(active.questions || [])}
          </div>
        </div>

        {renderQuestionNavigator(allQs, (q) => {
          const pIdx = passages.findIndex((p) => (p.questions || []).some((pq) => pq.id === q.id));
          if (pIdx >= 0) {
            setActivePassageIdx(pIdx);
            setReadingTab("questions");
          }
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Sticky Exam Timer Bar */}
      <div className="sticky top-[56px] z-10 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-canvas/92 backdrop-blur-xl">
        <div className="rounded-2xl bg-white border border-slate-200/80 px-3.5 py-2.5 shadow-sm flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="h-9 w-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 active:scale-95 transition"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${meta.bg} ${meta.text}`}>
                {meta.label}
              </span>
              <span className="text-xs font-bold text-ink truncate">{test.title}</span>
            </div>
          </div>

          {!result && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold tabular-nums border transition ${
                  urgentTime
                    ? "bg-rose-50 text-rose-700 border-rose-200 animate-pulse"
                    : lowTime
                    ? "bg-amber-50 text-amber-700 border-amber-200"
                    : "bg-slate-50 text-ink border-slate-200"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {formatSeconds(secondsLeft)}
                {timerRunning ? <Pause className="w-3 h-3 ml-0.5" /> : <Play className="w-3 h-3 ml-0.5" />}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="px-3 py-1.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold active:scale-95 transition disabled:opacity-50"
              >
                {submitting ? "Grading…" : "Submit"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Report View */}
      {result && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-brand text-white p-6 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 mb-2">
                  <Award className="w-3.5 h-3.5 text-emerald-300" />
                  Official Band Estimate
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                  Band {result.estimatedBand.toFixed(1)}
                </h2>
                <p className="text-sm text-indigo-100 mt-1">
                  {result.estimatedBand >= 8.0
                    ? "Outstanding! You hit your Band 8.0+ target on this session."
                    : "Great rep! Apply the targeted fixes below to push straight into Band 8+."}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={resetAttempt}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake
                </button>
                <Link
                  href="/coach"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-indigo-950 text-xs font-bold transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand" /> Review w/ Aria
                </Link>
              </div>
            </div>

            {result.sectionBands && (
              <div className="grid grid-cols-4 gap-2 mt-5">
                {Object.entries(result.sectionBands).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-white/10 p-2.5 text-center border border-white/10">
                    <div className="text-[10px] font-bold uppercase text-indigo-200">{k}</div>
                    <div className="text-lg font-extrabold tabular-nums mt-0.5">{v.toFixed(1)}</div>
                  </div>
                ))}
              </div>
            )}

            {result.criteria && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5">
                {Object.entries(result.criteria).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-white/10 p-2.5 text-center border border-white/10">
                    <div className="text-[10px] font-bold uppercase text-indigo-200">
                      {k.replace(/([A-Z])/g, " $1").trim()}
                    </div>
                    <div className="text-lg font-extrabold tabular-nums mt-0.5">{v.toFixed(1)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {result.metrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {Object.entries(result.metrics).map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white border border-slate-200 p-3 text-center">
                  <div className="text-[10px] font-bold uppercase text-muted">
                    {k.replace(/([A-Z])/g, " $1").trim()}
                  </div>
                  <div className="text-lg font-extrabold text-ink tabular-nums mt-0.5">{v}</div>
                </div>
              ))}
            </div>
          )}

          {result.strengths && result.strengths.length > 0 && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
              <h3 className="font-bold text-sm text-emerald-900 mb-2">What Worked Well</h3>
              <ul className="space-y-1.5 text-xs text-emerald-800">
                {result.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.tips && result.tips.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
              <h3 className="font-bold text-sm text-ink mb-2 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" /> Band 8+ Upgrade Actions
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {result.tips.map((t, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand mt-1.5 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.breakdown && result.breakdown.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="font-extrabold text-sm text-ink">
                Answer Breakdown ({result.scoreRaw}/{result.maxRaw} correct)
              </h3>
              {result.breakdown.map((b, i) => (
                <div
                  key={b.id}
                  className={`rounded-2xl p-4 border ${
                    b.isCorrect
                      ? "bg-emerald-50/50 border-emerald-200"
                      : "bg-rose-50/50 border-rose-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {b.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-bold text-ink">
                        {i + 1}. {b.prompt}
                      </p>
                      <p className="mt-1 text-slate-700">
                        Your answer: <strong>{b.userAnswer || "(blank)"}</strong> · Correct:{" "}
                        <strong className="text-emerald-700">{b.correctAnswer}</strong>
                      </p>
                      {b.explanation && <p className="mt-1 text-muted">{b.explanation}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {c.modelAnswer && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
              <h3 className="font-bold text-sm text-ink mb-2">Band 8+ Model Reference</h3>
              <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {c.modelAnswer}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Active Runner Content */}
      {!result && test.section === "LISTENING" && (
        listeningParts.length > 0 ? (
          renderMultiPartListening(listeningParts)
        ) : (
        <div className="space-y-4">
          {test.audioUrl && (
            <AudioPlayer
              src={test.audioUrl}
              fallbackSrc={test.audioRemoteUrl}
              title={test.title}
              source={test.audioSource}
              accent={test.audioAccent}
              initialDuration={test.audioDurationSeconds}
            />
          )}

          {c.contextSummary && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 mb-1">
                Episode Context
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{c.contextSummary}</p>
              {c.vocabularyWatchlist && c.vocabularyWatchlist.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {c.vocabularyWatchlist.map((w) => (
                    <span
                      key={w}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {renderQuestionList(c.questions || [])}

          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <label className="block text-xs font-bold text-ink mb-1.5">
              Active Listening Notes (optional)
            </label>
            <textarea
              rows={3}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder={c.notesPrompt || "Jot keywords, distractors, and new phrases you caught..."}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25"
            />
          </div>
        </div>
        )
      )}

      {!result && test.section === "READING" && (
        readingPassages.length > 0 ? (
          renderMultiPassageReading(readingPassages)
        ) : (
        <div className="space-y-4">
          {/* Mobile Passage / Questions switch */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/70 lg:hidden">
            <button
              type="button"
              onClick={() => setReadingTab("passage")}
              className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                readingTab === "passage" ? "bg-white text-ink shadow-sm" : "text-slate-600"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Passage
            </button>
            <button
              type="button"
              onClick={() => setReadingTab("questions")}
              className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                readingTab === "questions" ? "bg-white text-ink shadow-sm" : "text-slate-600"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" /> Questions ({c.questions?.length || 0})
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <article
              className={`lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-4 ${
                readingTab === "questions" ? "hidden lg:block" : "block"
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Academic Reading Passage
              </div>
              <h2 className="text-xl font-extrabold text-ink leading-tight">
                {c.passageTitle || test.title}
              </h2>
              <div className="space-y-4 text-[15px] leading-[1.75] text-slate-700">
                {(c.paragraphs || []).map((p, i) => (
                  <p key={i}>
                    <span className="inline-block text-[10px] font-bold text-slate-400 mr-2 align-top mt-1">
                      P{i + 1}
                    </span>
                    {p}
                  </p>
                ))}
              </div>
              {c.bandTip && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                  <strong>Band 8 Pacing Tip:</strong> {c.bandTip}
                </div>
              )}
            </article>

            <div className={`lg:col-span-6 ${readingTab === "passage" ? "hidden lg:block" : "block"}`}>
              {renderQuestionList(c.questions || [])}
            </div>
          </div>
        </div>
        )
      )}

      {!result && test.section === "WRITING" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-violet-50 text-violet-700">
                {test.category}
              </span>
              <span className="text-xs font-semibold text-muted">
                Min {c.minWords || 250} words · Target {c.recommendedWords || "285–315"}
              </span>
            </div>
            <p className="text-sm sm:text-[15px] font-semibold text-ink leading-relaxed">{c.prompt}</p>

            {c.visualType && c.visualData && (
              <WritingVisualChart
                visualType={c.visualType}
                unit={c.visualUnit}
                data={c.visualData}
              />
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowHints((v) => !v)}
                className="text-xs font-bold text-brand px-3 py-1.5 rounded-lg bg-brand-soft hover:bg-indigo-100 transition"
              >
                {showHints ? "Hide" : "Show"} Band 8 Outline
              </button>
              <button
                type="button"
                onClick={() => setShowModel((v) => !v)}
                className="text-xs font-bold text-slate-700 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition"
              >
                {showModel ? "Hide" : "Peek"} Model Essay
              </button>
            </div>

            {showHints && c.outline && (
              <ul className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3.5 space-y-1.5 text-xs text-indigo-950">
                {c.outline.map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            )}
            {showModel && c.modelAnswer && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {c.modelAnswer}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-ink">Your Response</span>
              <span
                className={`text-xs font-extrabold tabular-nums px-2.5 py-0.5 rounded-full ${
                  essayWords >= (c.minWords || 250)
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {essayWords} / {c.minWords || 250}+ words
              </span>
            </div>
            <textarea
              rows={12}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Write 4 clear paragraphs (Introduction, Body 1 / Overview, Body 2, Conclusion)..."
              className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand resize-y"
            />
          </div>
        </div>
      )}

      {!result && test.section === "SPEAKING" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-3">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-amber-50 text-amber-700">
              {c.speakingPart?.replace("_", " ") || "Speaking Drill"}
            </span>
            <h2 className="text-xl font-extrabold text-ink">{c.cueCardTitle || test.title}</h2>
            <p className="text-xs font-semibold text-muted">Cover these points naturally:</p>
            <ul className="space-y-1.5 text-sm text-slate-700 bg-amber-50/40 rounded-xl p-3.5 border border-amber-200/70">
              {(c.bulletPrompts || []).map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSpeakingPhase("prep");
                  setPhaseSecs(c.prepSeconds || 60);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold active:scale-95 transition"
              >
                Start {c.prepSeconds || 60}s Prep → {c.speakSeconds || 120}s Speak
              </button>
              <button
                type="button"
                onClick={startMic}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold active:scale-95 transition ${
                  isRecording
                    ? "bg-rose-600 text-white animate-pulse"
                    : "bg-brand text-white"
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isRecording ? "Stop Mic" : "Record Live"}
              </button>
              {speakingPhase !== "idle" && (
                <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800 text-xs font-extrabold tabular-nums">
                  {speakingPhase === "prep" ? "PREP" : "SPEAK"}: {formatSeconds(phaseSecs)}
                </span>
              )}
            </div>

            {micNote && <p className="text-[11px] text-muted">{micNote}</p>}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-ink">Transcript / Spoken Answer</span>
              <span className="text-xs font-bold text-muted tabular-nums">{speakingWords} words</span>
            </div>
            <textarea
              rows={7}
              value={speakingText}
              onChange={(e) => setSpeakingText(e.target.value)}
              placeholder="Tap 'Record Live' above (or use your iPhone keyboard mic icon) to capture your spoken answer for instant Band scoring..."
              className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand/25"
            />
          </div>

          {c.band8Tips && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-ink mb-1">Band 8 Speaking Tips</div>
              {c.band8Tips.map((t, i) => (
                <p key={i}>• {t}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {!result && test.section === "FULL_MOCK" && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-200/70">
            {(["LISTENING", "READING", "WRITING", "SPEAKING"] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setMockTab(sec)}
                className={`py-2 rounded-lg text-[11px] font-bold transition ${
                  mockTab === sec ? "bg-white text-brand shadow-sm" : "text-slate-600"
                }`}
              >
                {sec.slice(0, 1) + sec.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          {mockTab === "LISTENING" && (
            listeningParts.length > 0 ? (
              renderMultiPartListening(listeningParts)
            ) : (
            <div className="space-y-4">
              {test.audioUrl && (
                <AudioPlayer
                  src={test.audioUrl}
                  fallbackSrc={test.audioRemoteUrl}
                  title={`Mock Listening · ${test.title}`}
                  source={test.audioSource}
                  accent={test.audioAccent}
                  initialDuration={test.audioDurationSeconds}
                />
              )}
              {renderQuestionList((c.questions || []).filter((q) => q.section === "LISTENING"))}
            </div>
            )
          )}

          {mockTab === "READING" && (
            readingPassages.length > 0 ? (
              renderMultiPassageReading(readingPassages)
            ) : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
                <h2 className="font-extrabold text-lg text-ink">{c.passageTitle}</h2>
                {(c.paragraphs || []).map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed text-slate-700">
                    {p}
                  </p>
                ))}
              </div>
              {renderQuestionList((c.questions || []).filter((q) => q.section === "READING"))}
            </div>
            )
          )}

          {mockTab === "WRITING" && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <div className="text-[11px] font-bold uppercase text-violet-700">Task 2 Essay (40 min)</div>
              <p className="text-sm font-semibold text-ink">{c.writingPrompt}</p>
              <div className="text-xs font-bold text-muted">{essayWords} / 250+ words</div>
              <textarea
                rows={10}
                value={essayText}
                onChange={(e) => setEssayText(e.target.value)}
                placeholder="Write your 4-paragraph Task 2 essay here..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm leading-relaxed"
              />
            </div>
          )}

          {mockTab === "SPEAKING" && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <div className="text-[11px] font-bold uppercase text-amber-700">Part 2 Cue Card</div>
              <h3 className="font-extrabold text-lg text-ink">{c.speakingCueCard?.title}</h3>
              <ul className="space-y-1 text-sm text-slate-700">
                {(c.speakingCueCard?.bullets || []).map((b, i) => (
                  <li key={i}>• {b}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={startMic}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${
                  isRecording ? "bg-rose-600 text-white" : "bg-brand text-white"
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isRecording ? "Stop Mic" : "Record Speaking"}
              </button>
              <textarea
                rows={6}
                value={speakingText}
                onChange={(e) => setSpeakingText(e.target.value)}
                placeholder="Speak live or paste your Part 2 response transcript here..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm"
              />
            </div>
          )}
        </div>
      )}

      {/* Bottom Submit CTA */}
      {!result && (
        <button
          type="button"
          disabled={submitting}
          onClick={handleSubmit}
          className="w-full h-13 py-3.5 rounded-2xl bg-brand hover:bg-brand-dark text-white font-bold text-sm shadow-lg shadow-indigo-900/15 active:scale-[0.99] transition disabled:opacity-50"
        >
          {submitting ? "Scoring your response..." : "Finish & Get Instant Band Score"}
        </button>
      )}
    </div>
  );
}
