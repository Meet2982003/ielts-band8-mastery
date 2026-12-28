export type SectionType = "LISTENING" | "READING" | "WRITING" | "SPEAKING" | "FULL_MOCK" | "VOCAB";

export interface UserProfile {
  id: number;
  studentName: string;
  fullName?: string;
  username?: string;
  email?: string;
  targetBand: number;
  examDate: string;
  examTrack: string;
  dailyHours: number;
  streakDays: number;
}

export interface PracticeTestSummary {
  id: number;
  slug: string;
  title: string;
  section: SectionType;
  category: string;
  difficulty: string;
  examTrack: string;
  durationMinutes: number;
  totalQuestions: number;
  description: string;
  audioUrl?: string | null;
  audioRemoteUrl?: string | null;
  audioDurationSeconds?: number | null;
  audioSource?: string | null;
  audioAccent?: string | null;
  tags?: string;
  attempted?: boolean;
  bestBand?: number | null;
}

export interface QuestionItem {
  id: string;
  section?: string;
  number?: number;
  type: "MCQ" | "TFNG" | "FILL_BLANK" | string;
  prompt: string;
  options?: string[];
  answer?: string;
  explanation?: string;
}

export interface ListeningPartItem {
  partNumber: number;
  title: string;
  audioUrl: string;
  audioRemoteUrl?: string | null;
  audioDurationSeconds?: number | null;
  audioSource?: string | null;
  audioAccent?: string | null;
  contextSummary?: string;
  vocabularyWatchlist?: string[];
  questionRange?: string;
  questions: QuestionItem[];
}

export interface ReadingPassageItem {
  passageNumber: number;
  passageTitle: string;
  paragraphs: string[];
  questionRange?: string;
  questions: QuestionItem[];
}

export interface PracticeTestFull extends PracticeTestSummary {
  content: {
    isFullPaper?: boolean;
    paperFormat?: string;
    parts?: ListeningPartItem[];
    passages?: ReadingPassageItem[];
    listeningParts?: ListeningPartItem[];
    readingPassages?: ReadingPassageItem[];
    audioNote?: string;
    sourceUrl?: string;
    contextSummary?: string;
    examStrategy?: string[];
    vocabularyWatchlist?: string[];
    notesPrompt?: string;
    passageTitle?: string;
    paragraphs?: string[];
    bandTip?: string;
    taskType?: string;
    minWords?: number;
    recommendedWords?: string;
    prompt?: string;
    visualType?: "line" | "bar";
    visualUnit?: string;
    visualData?: Record<string, string | number>[];
    outline?: string[];
    modelAnswer?: string;
    speakingPart?: string;
    prepSeconds?: number;
    speakSeconds?: number;
    cueCardTitle?: string;
    bulletPrompts?: string[];
    band8Tips?: string[];
    timingBreakdown?: Record<string, number>;
    listeningIntro?: string;
    writingPrompt?: string;
    speakingCueCard?: { title: string; bullets: string[] };
    questions?: QuestionItem[];
  };
}

export interface TestAttempt {
  id: number;
  testId: number;
  testSlug: string;
  testTitle: string;
  section: string;
  scoreRaw: number;
  maxRaw: number;
  estimatedBand: number;
  durationSeconds: number;
  createdAt: string;
}

export interface StudyPlanTask {
  id: number;
  dayNumber: number;
  scheduledDate: string;
  phaseTitle: string;
  title: string;
  section: string;
  durationMinutes: number;
  description: string;
  priority: string;
  recommendedTestSlug?: string | null;
  completed: boolean;
}

export interface StudyPlanDay {
  dayNumber: number;
  date: string;
  phaseTitle: string;
  totalMinutes: number;
  completedCount: number;
  totalCount: number;
  tasks: StudyPlanTask[];
}

export interface CoachMessage {
  id: number;
  role: "USER" | "ASSISTANT";
  content: string;
  metaJson?: string;
  createdAt: string;
}

export interface VocabItem {
  id: number;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  collocation: string;
  exampleSentence: string;
  bandLevel: string;
  topic: string;
  masteryLevel: number;
  reviewCount: number;
}

export interface DashboardData {
  profile: UserProfile;
  daysRemaining: number;
  currentOverallBand: number;
  targetBand: number;
  bandGap: number;
  readinessPercent: number;
  recommendedDailyHours: number;
  totalAttempts: number;
  totalMinutesPracticed: number;
  planCompletedTasks: number;
  planTotalTasks: number;
  planProgressPercent: number;
  sectionBands: Record<string, number>;
  sectionAttempts: Record<string, number>;
  weakestSection: string;
  catalogCounts: Record<string, number>;
  scoreTrend: { label: string; band: number; target: number; section: string; title: string }[];
  todaysTasks: StudyPlanTask[];
  recentAttempts: TestAttempt[];
  recommendedNextTest: PracticeTestSummary | null;
  vocabMastered: number;
  vocabTotal: number;
}

export const API_BASE = "/api/backend";

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    let message = `API ${res.status}: ${path}`;
    let code: string | undefined;
    try {
      const payload = (await res.json()) as { error?: string; code?: string };
      if (payload?.error) message = payload.error;
      if (payload?.code) code = payload.code;
    } catch {
      // keep default message
    }
    if (res.status === 401 && typeof window !== "undefined" && !path.startsWith("/api/auth/")) {
      window.dispatchEvent(new CustomEvent("ielts:unauthorized"));
    }
    throw new ApiError(res.status, message, code);
  }
  return res.json();
}

export function sectionMeta(section: string) {
  switch (section?.toUpperCase()) {
    case "LISTENING":
      return { label: "Listening", short: "L", bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200", accent: "#0284C7" };
    case "READING":
      return { label: "Reading", short: "R", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", accent: "#059669" };
    case "WRITING":
      return { label: "Writing", short: "W", bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200", accent: "#7C3AED" };
    case "SPEAKING":
      return { label: "Speaking", short: "S", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", accent: "#D97706" };
    case "FULL_MOCK":
      return { label: "Full Mock", short: "M", bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", accent: "#4338CA" };
    default:
      return { label: "Vocab", short: "V", bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200", accent: "#E11D48" };
  }
}

export function formatBand(val?: number | null) {
  if (!val || val <= 0) return "—";
  return val.toFixed(1);
}

export function formatDifficulty(diff?: string) {
  if (!diff) return "Band 8";
  return diff.replace("BAND_", "Band ");
}

export function formatSeconds(secs: number) {
  const s = Math.max(0, Math.floor(secs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
