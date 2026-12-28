"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Clock,
  Headphones,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
} from "lucide-react";
import {
  apiFetch,
  formatDifficulty,
  PracticeTestSummary,
  sectionMeta,
} from "@/lib/api";

const SECTIONS = [
  { key: "ALL", label: "All" },
  { key: "LISTENING", label: "Listening" },
  { key: "READING", label: "Reading" },
  { key: "WRITING", label: "Writing" },
  { key: "SPEAKING", label: "Speaking" },
  { key: "FULL_MOCK", label: "Full Mocks" },
];

const DIFFS = [
  { key: "ALL", label: "Any Level" },
  { key: "BAND_7", label: "Band 7" },
  { key: "BAND_8", label: "Band 8" },
  { key: "BAND_9", label: "Band 9" },
];

function PracticeContent() {
  const searchParams = useSearchParams();
  const initialSection = searchParams.get("section")?.toUpperCase() || "ALL";

  const [section, setSection] = useState(initialSection);
  const [difficulty, setDifficulty] = useState("ALL");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<PracticeTestSummary[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSection(searchParams.get("section")?.toUpperCase() || "ALL");
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          section,
          difficulty,
          search,
          page: "0",
          size: "250",
        });
        const data = await apiFetch<{ items: PracticeTestSummary[]; totalItems: number }>(
          `/api/tests?${params.toString()}`,
          { signal: controller.signal }
        );
        setItems(
          [...data.items].sort((a, b) => {
            const a40 = String(a.tags || "").includes("exam-40q") ? 0 : 1;
            const b40 = String(b.tags || "").includes("exam-40q") ? 0 : 1;
            return a40 - b40;
          })
        );
        setTotalItems(data.totalItems);
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 120);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [section, difficulty, search]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Practice Library
        </h1>
        <p className="text-sm text-muted mt-1">
          {totalItems} timed sessions & tests across Listening (real BBC audio), Reading, Writing, Speaking & Full Mocks.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search BBC topics, TFNG, Task 2, cue cards..."
            className="w-full h-12 pl-10 pr-4 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand transition shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSection(s.key)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border transition active:scale-95 ${
                section === s.key
                  ? "bg-brand text-white border-brand shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {DIFFS.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setDifficulty(d.key)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                difficulty === d.key
                  ? "bg-slate-900 text-white"
                  : "bg-slate-200/60 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {d.label}
            </button>
          ))}
          <span className="ml-auto text-[11px] font-semibold text-muted shrink-0">
            {items.length} shown
          </span>
        </div>

        {(section === "LISTENING" || section === "ALL") && (
          <div className="rounded-2xl bg-sky-50/75 border border-sky-200/80 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <span className="text-sky-950 font-medium">
              <strong>100 Real BBC 6 Minute English Audios</strong> (12 offline MP3 + 88 HTTPS streams). Want official exam-format Section 1–4 mock tapes too?
            </span>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <a
                href="https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-english-practice-tests/listening"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-white border border-sky-200 text-sky-700 font-bold hover:bg-sky-100 transition"
              >
                British Council ↗
              </a>
              <a
                href="https://ielts.idp.com/prepare/article-free-listening-practice-tests"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-white border border-sky-200 text-sky-700 font-bold hover:bg-sky-100 transition"
              >
                IDP Official ↗
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
          <p className="font-bold text-ink">No matching sessions</p>
          <p className="text-xs text-muted mt-1">Try clearing your search or switching sections.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {items.map((t) => {
            const meta = sectionMeta(t.section);
            const hasLocalAudio = t.audioUrl?.startsWith("/audio/");
            return (
              <Link
                key={t.id}
                href={`/tests/${t.id}`}
                className="group flex flex-col rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card hover:border-brand/45 transition active:scale-[0.985]"
              >
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg ${meta.bg} ${meta.text}`}
                    >
                      {meta.label}
                    </span>
                    {String(t.tags || "").includes("exam-40q") && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-lg bg-brand text-white">
                        {t.section === "FULL_MOCK" ? "80 Qs Official" : "40 Qs Paper"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {t.attempted && t.bestBand != null && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                        <CheckCircle2 className="w-3 h-3" /> {t.bestBand.toFixed(1)}
                      </span>
                    )}
                    <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-100 text-slate-600">
                      {formatDifficulty(t.difficulty)}
                    </span>
                  </div>
                </div>

                <h3 className="font-bold text-[15px] text-ink leading-snug group-hover:text-brand transition line-clamp-2">
                  {t.title}
                </h3>
                <p className="text-xs text-muted mt-1.5 line-clamp-2 flex-1">{t.description}</p>

                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-500">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {t.durationMinutes}m
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5" /> {t.totalQuestions} Qs
                    </span>
                    {t.audioUrl && (
                      <span className="inline-flex items-center gap-1 text-sky-600">
                        <Headphones className="w-3.5 h-3.5" /> {hasLocalAudio ? "MP3" : "Stream"}
                      </span>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-brand group-hover:translate-x-0.5 transition shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />}>
      <PracticeContent />
    </Suspense>
  );
}
