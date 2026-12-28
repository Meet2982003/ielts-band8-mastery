"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Volume2,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Eye,
  EyeOff,
  ListFilter,
  ThumbsUp,
  ThumbsDown,
  RotateCw,
  Globe,
  Trash2,
  Loader2,
  Award,
  Zap,
} from "lucide-react";
import { apiFetch, VocabItem } from "@/lib/api";
import { VOCAB_ENRICHMENT } from "@/lib/vocabEnrichment";

interface DictDefinition {
  definition: string;
  example?: string;
  synonyms?: string[];
  antonyms?: string[];
}

interface DictMeaning {
  partOfSpeech: string;
  definitions: DictDefinition[];
  synonyms?: string[];
  antonyms?: string[];
}

interface DictEntry {
  word: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string }[];
  origin?: string;
  meanings: DictMeaning[];
}

interface CachedLookup {
  entries: DictEntry[] | null;
  synonyms: string[];
  antonyms: string[];
  error: string | null;
}

interface SavedWord {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  synonyms: string[];
  example?: string;
  savedAt: string;
}

const SAVED_KEY = "ielts_saved_words_v1";
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const FALLBACK_IELTS = [
  "ubiquitous",
  "mitigate",
  "exacerbate",
  "pragmatic",
  "resilience",
  "ameliorate",
  "ephemeral",
  "conducive",
  "cogent",
  "proliferate",
];

function findLocalEnrichment(word: string) {
  const target = word.toLowerCase();
  const key = Object.keys(VOCAB_ENRICHMENT).find((k) => k.toLowerCase() === target);
  return key ? VOCAB_ENRICHMENT[key] : undefined;
}

export default function VocabularyPage() {
  const [mode, setMode] = useState<"dictionary" | "ielts40" | "saved">("dictionary");
  const [browseScope, setBrowseScope] = useState<"ielts" | "all">("ielts");

  // Full Word Banks loaded from /public/data/ (fast ~100 KB total)
  const [ieltsWords, setIeltsWords] = useState<string[]>(FALLBACK_IELTS);
  const [allEnglishWords, setAllEnglishWords] = useState<string[]>(FALLBACK_IELTS);
  const ieltsSet = useMemo(() => new Set(ieltsWords.map((w) => w.toLowerCase())), [ieltsWords]);
  const activePool = browseScope === "ielts" ? ieltsWords : allEnglishWords;

  // In-memory Turbo Cache + AbortController for 0ms Prev/Next switching
  const cacheRef = useRef<Map<string, CachedLookup>>(new Map());
  const inFlightRef = useRef<Map<string, Promise<CachedLookup>>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  // Live Dictionary State
  const [query, setQuery] = useState("ubiquitous");
  const [currentWord, setCurrentWord] = useState("ubiquitous");
  const [dictEntries, setDictEntries] = useState<DictEntry[] | null>(null);
  const [extraSynonyms, setExtraSynonyms] = useState<string[]>([]);
  const [extraAntonyms, setExtraAntonyms] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [activeLetter, setActiveLetter] = useState<string>("U");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const audioWokenRef = useRef(false);
  const [voiceAccent, setVoiceAccent] = useState<"en-GB" | "en-US">("en-GB");

  // Curated 40 IELTS Power Words State (PostgreSQL SRS)
  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [topicFilter, setTopicFilter] = useState("ALL");
  const [vocabIdx, setVocabIdx] = useState(0);
  const [flipped, setFlipped] = useState(true);
  const [showList, setShowList] = useState(false);

  // Load saved words from PostgreSQL (+ one-time migration from localStorage), word banks, and curated 40 pack
  useEffect(() => {
    apiFetch<SavedWord[]>("/api/saved-words")
      .then(async (dbWords) => {
        setSavedWords(dbWords);
        try {
          const raw = localStorage.getItem(SAVED_KEY);
          if (raw) {
            const localList: SavedWord[] = JSON.parse(raw);
            const dbSet = new Set(dbWords.map((d) => d.word.toLowerCase()));
            const missing = localList.filter((l) => l.word && !dbSet.has(l.word.toLowerCase()));
            if (missing.length > 0) {
              for (const item of missing) {
                await apiFetch<SavedWord>("/api/saved-words", {
                  method: "POST",
                  body: JSON.stringify(item),
                }).catch(() => {});
              }
              const refreshed = await apiFetch<SavedWord[]>("/api/saved-words");
              setSavedWords(refreshed);
            }
            localStorage.removeItem(SAVED_KEY);
          }
        } catch {
          // ignore migration error
        }
      })
      .catch(() => {
        try {
          const raw = localStorage.getItem(SAVED_KEY);
          if (raw) setSavedWords(JSON.parse(raw));
        } catch {
          // ignore
        }
      });
    fetch("/data/ielts_words.json")
      .then((r) => r.json())
      .then((arr: string[]) => {
        if (Array.isArray(arr) && arr.length > 0) setIeltsWords(arr);
      })
      .catch(() => {});
    fetch("/data/english_words.json")
      .then((r) => r.json())
      .then((arr: string[]) => {
        if (Array.isArray(arr) && arr.length > 0) setAllEnglishWords(arr);
      })
      .catch(() => {});
    apiFetch<VocabItem[]>("/api/vocabulary").then(setVocab).catch(() => {});
  }, []);

  // Core cached fetcher (deduplicates concurrent requests!)
  const fetchWordData = useCallback(async (rawWord: string, signal?: AbortSignal): Promise<CachedLookup> => {
    const w = rawWord.trim().toLowerCase();
    const cached = cacheRef.current.get(w);
    if (cached) return cached;

    const existingPromise = inFlightRef.current.get(w);
    if (existingPromise) return existingPromise;

    const promise = (async (): Promise<CachedLookup> => {
      try {
        const [dictRes, synRes, antRes] = await Promise.allSettled([
          fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`, { signal }),
          fetch(`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(w)}&max=12`, { signal }),
          fetch(`https://api.datamuse.com/words?rel_ant=${encodeURIComponent(w)}&max=8`, { signal }),
        ]);

        let entries: DictEntry[] | null = null;
        let synonyms: string[] = [];
        let antonyms: string[] = [];

        if (dictRes.status === "fulfilled" && dictRes.value.ok) {
          entries = await dictRes.value.json();
        }
        if (synRes.status === "fulfilled" && synRes.value.ok) {
          const syns: { word: string }[] = await synRes.value.json();
          synonyms = syns.map((s) => s.word);
        }
        if (antRes.status === "fulfilled" && antRes.value.ok) {
          const ants: { word: string }[] = await antRes.value.json();
          antonyms = ants.map((a) => a.word);
        }

        const result: CachedLookup = {
          entries,
          synonyms,
          antonyms,
          error: entries ? null : `No exact online dictionary entry found for "${w}".`,
        };
        if (!signal?.aborted) {
          cacheRef.current.set(w, result);
        }
        return result;
      } finally {
        inFlightRef.current.delete(w);
      }
    })();

    inFlightRef.current.set(w, promise);
    return promise;
  }, []);

  // Silently prefetch neighbors (+1, +2, +3, -1) so Prev/Next feels INSTANT (0ms!)
  const prefetchNeighbors = useCallback(
    (word: string, pool: string[]) => {
      if (pool.length <= 1) return;
      const idx = pool.indexOf(word.toLowerCase());
      if (idx === -1) return;
      const targets = [
        pool[(idx + 1) % pool.length],
        pool[(idx + 2) % pool.length],
        pool[(idx + 3) % pool.length],
        pool[(idx - 1 + pool.length) % pool.length],
      ];
      targets.forEach((t) => {
        if (t && !cacheRef.current.has(t) && !inFlightRef.current.has(t)) {
          fetchWordData(t).catch(() => {});
        }
      });
    },
    [fetchWordData]
  );

  const lookupWord = useCallback(
    async (rawWord: string) => {
      const w = rawWord.trim();
      if (!w) return;
      const lower = w.toLowerCase();

      setMode("dictionary");
      setQuery(w);
      setCurrentWord(lower);
      setActiveLetter(lower[0]?.toUpperCase() || "A");
      setSuggestions([]);
      setSearchError(null);

      // Cancel stale fetch if user clicked rapidly
      if (abortRef.current) abortRef.current.abort();

      // Instant 0ms cache hit!
      const cached = cacheRef.current.get(lower);
      if (cached) {
        setDictEntries(cached.entries);
        setExtraSynonyms(cached.synonyms);
        setExtraAntonyms(cached.antonyms);
        setSearchError(cached.entries ? null : cached.error);
        setSearching(false);
        prefetchNeighbors(lower, activePool);
        return;
      }

      // Show local Band 8+ enrichment immediately while fetching pronunciation/extra senses
      const localEnr = findLocalEnrichment(lower);
      if (localEnr) {
        setDictEntries([
          {
            word: lower,
            meanings: [
              {
                partOfSpeech: "academic",
                definitions: [{ definition: localEnr.meaning, example: localEnr.examples[0]?.sentence }],
                synonyms: localEnr.synonyms,
                antonyms: localEnr.antonyms,
              },
            ],
          },
        ]);
        setExtraSynonyms(localEnr.synonyms);
        setExtraAntonyms(localEnr.antonyms);
        setSearching(false);
      } else {
        setDictEntries(null);
        setExtraSynonyms([]);
        setExtraAntonyms([]);
        setSearching(true);
      }

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetchWordData(lower, controller.signal);
        if (controller.signal.aborted) return;
        if (res.entries) {
          setDictEntries(res.entries);
          setExtraSynonyms(res.synonyms);
          setExtraAntonyms(res.antonyms);
          setSearchError(null);
        } else if (!localEnr) {
          setSearchError(res.error);
        }
        prefetchNeighbors(lower, activePool);
      } catch {
        // ignore aborts
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    },
    [activePool, fetchWordData, prefetchNeighbors]
  );

  // Initial load on mount
  useEffect(() => {
    lookupWord("ubiquitous");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-prefetch whenever pool switches between IELTS Important & All English
  useEffect(() => {
    prefetchNeighbors(currentWord, activePool);
  }, [activePool, currentWord, prefetchNeighbors]);

  // Fast instant local autocomplete from our 9,914-word index!
  useEffect(() => {
    const clean = query.trim().toLowerCase();
    if (clean.length < 2 || clean === currentWord) {
      setSuggestions([]);
      return;
    }
    const localMatches = allEnglishWords
      .filter((w) => w.startsWith(clean) && w !== clean)
      .slice(0, 7);
    setSuggestions(localMatches);
  }, [query, currentWord, allEnglishWords]);

  const currentPoolIdx = activePool.indexOf(currentWord.toLowerCase());

  const goPrevWord = () => {
    if (activePool.length === 0) return;
    const prevIdx =
      currentPoolIdx >= 0
        ? (currentPoolIdx - 1 + activePool.length) % activePool.length
        : activePool.length - 1;
    lookupWord(activePool[prevIdx]);
  };

  const goNextWord = () => {
    if (activePool.length === 0) return;
    const nextIdx =
      currentPoolIdx >= 0 ? (currentPoolIdx + 1) % activePool.length : 0;
    lookupWord(activePool[nextIdx]);
  };

  const jumpToLetter = (letter: string) => {
    setActiveLetter(letter);
    const target = letter.toLowerCase();
    const match = activePool.find((w) => w.startsWith(target));
    if (match) {
      lookupWord(match);
    } else {
      const anyMatch = allEnglishWords.find((w) => w.startsWith(target));
      if (anyMatch) {
        setBrowseScope("all");
        lookupWord(anyMatch);
      }
    }
  };

  const primaryEntry = dictEntries?.[0];
  const localEnrichmentForLookup = findLocalEnrichment(primaryEntry?.word || currentWord);
  const isIeltsImportant = ieltsSet.has((primaryEntry?.word || currentWord).toLowerCase());

  const extractBestAudioUrl = (entries?: DictEntry[] | null) => {
    if (!entries) return "";
    const candidates: string[] = [];
    for (const entry of entries) {
      for (const p of entry.phonetics || []) {
        if (p.audio && p.audio.trim()) {
          candidates.push(p.audio.startsWith("//") ? `https:${p.audio}` : p.audio);
        }
      }
    }
    if (candidates.length === 0) return "";
    // Prefer crisp UK/US studio recordings
    return (
      candidates.find((u) => u.includes("-uk.mp3")) ||
      candidates.find((u) => u.includes("-us.mp3")) ||
      candidates[0]
    );
  };

  const audioUrl = useMemo(() => extractBestAudioUrl(dictEntries), [dictEntries]);

  const phoneticText = useMemo(() => {
    if (!dictEntries) return "";
    for (const entry of dictEntries) {
      if (entry.phonetic) return entry.phonetic;
      const p = entry.phonetics?.find((x) => x.text);
      if (p?.text) return p.text;
    }
    return "";
  }, [dictEntries]);

  const mergedSynonyms = useMemo(() => {
    const set = new Set<string>();
    (localEnrichmentForLookup?.synonyms || []).forEach((s) => set.add(s));
    (dictEntries || []).forEach((e) =>
      e.meanings.forEach((m) => {
        (m.synonyms || []).forEach((s) => set.add(s));
        m.definitions.forEach((d) => (d.synonyms || []).forEach((s) => set.add(s)));
      })
    );
    extraSynonyms.forEach((s) => set.add(s));
    set.delete(currentWord.toLowerCase());
    return Array.from(set).slice(0, 18);
  }, [dictEntries, extraSynonyms, localEnrichmentForLookup, currentWord]);

  const mergedAntonyms = useMemo(() => {
    const set = new Set<string>();
    (localEnrichmentForLookup?.antonyms || []).forEach((s) => set.add(s));
    (dictEntries || []).forEach((e) =>
      e.meanings.forEach((m) => {
        (m.antonyms || []).forEach((s) => set.add(s));
        m.definitions.forEach((d) => (d.antonyms || []).forEach((s) => set.add(s)));
      })
    );
    extraAntonyms.forEach((s) => set.add(s));
    return Array.from(set).slice(0, 10);
  }, [dictEntries, extraAntonyms, localEnrichmentForLookup]);

  const allDictExamples = useMemo(() => {
    const exs: { partOfSpeech: string; sentence: string }[] = [];
    (dictEntries || []).forEach((e) =>
      e.meanings.forEach((m) =>
        m.definitions.forEach((d) => {
          if (d.example) exs.push({ partOfSpeech: m.partOfSpeech, sentence: d.example });
        })
      )
    );
    return exs;
  }, [dictEntries]);

  const pickClearVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    // Prefer instant ON-DEVICE (localService === true) voices so speech starts in <20ms!
    const localPreferred = ["Samantha", "Karen", "Daniel", "Moira", "Tessa", "Zira", "Jenny", "Aria", "Sonia"];
    for (const name of localPreferred) {
      const match = voices.find(
        (v) => v.localService && v.lang.startsWith("en") && v.name.toLowerCase().includes(name.toLowerCase())
      );
      if (match) return match;
    }
    const anyLocalGb = voices.find((v) => v.localService && v.lang === "en-GB");
    if (anyLocalGb) return anyLocalGb;
    const anyLocalEn = voices.find((v) => v.localService && v.lang.startsWith("en"));
    if (anyLocalEn) return anyLocalEn;
    return voices.find((v) => v.lang.startsWith("en")) || null;
  };

  const getNeuralTtsUrl = useCallback(
    (word: string, accent: "en-GB" | "en-US" = voiceAccent) =>
      `/api/tts?word=${encodeURIComponent(word.trim())}&lang=${accent}`,
    [voiceAccent]
  );

  // Tiny silent Web Audio pulse wakes laptop/Bluetooth/iPhone audio driver so first syllable is NEVER clipped
  const wakeAudioHardware = () => {
    if (audioWokenRef.current || typeof window === "undefined") return;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
      }
    } catch {
      // ignore
    }
    audioWokenRef.current = true;
  };

  const speakWithSynth = (word: string, rate = 0.95) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
    const u = new SpeechSynthesisUtterance(word);
    const voice = pickClearVoice();
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = voiceAccent;
    }
    u.rate = rate;
    u.pitch = 1.02;
    u.volume = 1.0;
    window.speechSynthesis.speak(u);
  };

  const preloadAudioClip = useCallback((cacheKey: string, url: string) => {
    const key = cacheKey.trim().toLowerCase();
    if (!url || audioCacheRef.current.has(key)) return;
    const el = new Audio();
    el.preload = "auto";
    el.src = url;
    el.load();
    audioCacheRef.current.set(key, el);
  }, []);

  const playClipCleanly = (el: HTMLAudioElement, rate: number, fallbackWord: string, fallbackUrl?: string) => {
    // Pause any other currently playing cached clip so voices never overlap
    audioCacheRef.current.forEach((other) => {
      if (other !== el && !other.paused) {
        other.pause();
        other.currentTime = 0;
      }
    });
    el.pause();
    el.currentTime = 0;
    el.playbackRate = rate;
    el.volume = 1.0;

    const firstTry = !audioWokenRef.current;
    wakeAudioHardware();

    const start = () => {
      el.play().catch(() => {
        if (fallbackUrl) {
          const fb = new Audio(fallbackUrl);
          fb.playbackRate = rate;
          fb.play().catch(() => speakWithSynth(fallbackWord, rate === 1 ? 0.95 : 0.78));
        } else {
          speakWithSynth(fallbackWord, rate === 1 ? 0.95 : 0.78);
        }
      });
    };

    // Wait 90ms ONLY on the very first click of the session so hardware mixer finishes waking cleanly
    if (firstTry) {
      setTimeout(start, 90);
    } else {
      start();
    }
  };

  const speakWord = (word: string, rate = 1.0) => {
    const clean = word.trim().toLowerCase();
    const key = `${voiceAccent}:${clean}`;
    const neuralUrl = getNeuralTtsUrl(clean, voiceAccent);
    const dictFallbackUrl =
      clean === (primaryEntry?.word || "").toLowerCase() && audioUrl
        ? audioUrl
        : extractBestAudioUrl(cacheRef.current.get(clean)?.entries);

    let clip = audioCacheRef.current.get(key);
    if (!clip) {
      clip = new Audio();
      clip.preload = "auto";
      clip.src = neuralUrl;
      clip.load();
      audioCacheRef.current.set(key, clip);
    }

    playClipCleanly(clip, rate, word, dictFallbackUrl || undefined);
  };

  const isSaved = (w: string) => savedWords.some((s) => s.word.toLowerCase() === w.toLowerCase());

  const toggleSaveCurrent = async () => {
    if (!primaryEntry) return;
    const w = primaryEntry.word.toLowerCase();
    const exists = isSaved(w);
    if (exists) {
      setSavedWords((prev) => prev.filter((s) => s.word.toLowerCase() !== w));
      try {
        await apiFetch(`/api/saved-words/${encodeURIComponent(w)}`, { method: "DELETE" });
      } catch {
        // revert not strictly needed; reload next time
      }
    } else {
      const firstMeaning = primaryEntry.meanings[0];
      const firstDef = firstMeaning?.definitions?.[0];
      const payload: SavedWord = {
        word: w,
        phonetic: phoneticText,
        partOfSpeech: firstMeaning?.partOfSpeech || "",
        definition: firstDef?.definition || "",
        synonyms: mergedSynonyms.slice(0, 6),
        example: allDictExamples[0]?.sentence || "",
        savedAt: new Date().toISOString(),
      };
      setSavedWords((prev) => [payload, ...prev.filter((s) => s.word.toLowerCase() !== w)]);
      try {
        const saved = await apiFetch<SavedWord>("/api/saved-words", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSavedWords((prev) => [saved, ...prev.filter((s) => s.word.toLowerCase() !== saved.word.toLowerCase())]);
      } catch {
        // keep optimistic UI
      }
    }
  };

  const removeSaved = async (w: string) => {
    const lower = w.toLowerCase();
    setSavedWords((prev) => prev.filter((s) => s.word.toLowerCase() !== lower));
    try {
      await apiFetch(`/api/saved-words/${encodeURIComponent(lower)}`, { method: "DELETE" });
    } catch {
      // ignore
    }
  };

  // Curated 40 IELTS Power Words helpers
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

  const reviewCard = async (knewIt: boolean) => {
    const card = filteredVocab[vocabIdx];
    if (!card) return;
    await apiFetch(`/api/vocabulary/${card.id}/review`, {
      method: "POST",
      body: JSON.stringify({ knewIt }),
    });
    setVocabIdx((i) => (i + 1) % Math.max(1, filteredVocab.length));
    const res = await apiFetch<VocabItem[]>("/api/vocabulary");
    setVocab(res);
  };

  const activeCard = filteredVocab[vocabIdx];

  // Warm browser voices immediately & preload studio MP3 for both Dictionary & IELTS Top 40 active words
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  useEffect(() => {
    if (primaryEntry?.word) {
      const clean = primaryEntry.word.toLowerCase();
      preloadAudioClip(`${voiceAccent}:${clean}`, getNeuralTtsUrl(clean, voiceAccent));
    }
  }, [primaryEntry?.word, voiceAccent, preloadAudioClip, getNeuralTtsUrl]);

  useEffect(() => {
    if (!activeCard?.word) return;
    const clean = activeCard.word.toLowerCase();
    preloadAudioClip(`${voiceAccent}:${clean}`, getNeuralTtsUrl(clean, voiceAccent));
  }, [activeCard?.word, voiceAccent, preloadAudioClip, getNeuralTtsUrl]);
  const extra = activeCard ? VOCAB_ENRICHMENT[activeCard.word] : undefined;
  const curatedExamples = extra?.examples?.length
    ? extra.examples
    : activeCard
    ? [{ context: activeCard.topic, sentence: activeCard.exampleSentence }]
    : [];

  return (
    <div className="space-y-5 min-w-0">
      {audioUrl && <audio ref={audioRef} src={audioUrl} preload="auto" />}

      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-brand text-white p-5 sm:p-6 shadow-card">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15">
              <Globe className="w-3.5 h-3.5 text-emerald-300" />
              {allEnglishWords.length.toLocaleString()} English Words + Live Internet Lookup
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/25">
              <Award className="w-3 h-3" /> {ieltsWords.length} IELTS Important
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/25">
              <Zap className="w-3 h-3" /> Instant Prefetch
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Vocabulary Universe
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100/85 max-w-2xl">
            Browse <strong>{allEnglishWords.length.toLocaleString()} real English words</strong> (A–Z) with your <strong>{ieltsWords.length} IELTS Important Words</strong> separated cleanly — or search any word on the internet with instant cached <strong>Prev / Next</strong> switching!
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupWord(query);
            }}
            className="flex gap-2 pt-1 max-w-2xl"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${allEnglishWords.length.toLocaleString()}+ words or any word online...`}
                className="w-full h-12 pl-10 pr-4 rounded-2xl bg-white text-ink placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-300 shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="h-12 px-5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-indigo-950 text-sm font-extrabold shrink-0 active:scale-95 transition shadow-sm"
            >
              Search
            </button>
          </form>

          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => lookupWord(s)}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/15 transition"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Mode Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setMode("dictionary")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition active:scale-95 ${
            mode === "dictionary"
              ? "bg-brand text-white border-brand shadow-sm"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          All Words ({allEnglishWords.length.toLocaleString()})
        </button>
        <button
          type="button"
          onClick={() => setMode("ielts40")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition active:scale-95 ${
            mode === "ielts40"
              ? "bg-brand text-white border-brand shadow-sm"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          IELTS Top 40 Deep Pack
        </button>
        <button
          type="button"
          onClick={() => setMode("saved")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition active:scale-95 ${
            mode === "saved"
              ? "bg-brand text-white border-brand shadow-sm"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
          }`}
        >
          <BookMarked className="w-3.5 h-3.5" />
          Saved ({savedWords.length})
        </button>
      </div>

      {/* MODE 1: GLOBAL DICTIONARY + 9,914 WORDS + 545 SEPARATE IELTS WORDS */}
      {mode === "dictionary" && (
        <div className="space-y-3.5">
          {/* Separate IELTS Important vs All English toggle + position */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="inline-flex p-1 rounded-xl bg-slate-200/75 w-fit">
              <button
                type="button"
                onClick={() => {
                  setBrowseScope("ielts");
                  if (!ieltsSet.has(currentWord)) lookupWord(ieltsWords[0] || "mitigate");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  browseScope === "ielts" ? "bg-white text-brand shadow-sm" : "text-slate-600"
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                IELTS Important ({ieltsWords.length})
              </button>
              <button
                type="button"
                onClick={() => setBrowseScope("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  browseScope === "all" ? "bg-white text-ink shadow-sm" : "text-slate-600"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                All English ({allEnglishWords.length.toLocaleString()})
              </button>
            </div>

            {currentPoolIdx >= 0 && (
              <div className="text-xs font-bold text-muted tabular-nums">
                Word #{(currentPoolIdx + 1).toLocaleString()} of {activePool.length.toLocaleString()}{" "}
                <span className="text-brand">({browseScope === "ielts" ? "IELTS" : "A–Z"})</span>
              </div>
            )}
          </div>

          {/* A–Z Instant Letter Jump Bar */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
            {ALPHABET.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => jumpToLetter(l)}
                className={`shrink-0 h-8 w-8 rounded-lg text-[11px] font-extrabold transition active:scale-95 ${
                  activeLetter === l
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-brand hover:text-brand"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {searching && (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center flex flex-col items-center gap-2 shadow-card">
              <Loader2 className="w-6 h-6 text-brand animate-spin" />
              <p className="text-sm font-semibold text-muted">Loading &ldquo;{currentWord}&rdquo;…</p>
            </div>
          )}

          {searchError && !searching && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-5 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-sm text-rose-800">{searchError}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrevWord}
                  className="h-9 px-3 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-800 inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <button
                  type="button"
                  onClick={goNextWord}
                  className="h-9 px-3 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-800 inline-flex items-center gap-1"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {primaryEntry && !searching && (
            <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-card space-y-6">
              {/* Word Header + Prev / Next / Save Word */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    {isIeltsImportant ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        <Award className="w-3 h-3" /> IELTS Important
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        General English
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight capitalize">
                      {primaryEntry.word}
                    </h2>
                    <button
                      type="button"
                      onClick={() => speakWord(primaryEntry.word, 1.0)}
                      className="h-10 px-3.5 rounded-xl bg-brand-soft hover:bg-indigo-100 text-brand text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition"
                      aria-label="Listen pronunciation"
                    >
                      <Volume2 className="w-4 h-4" /> Listen
                    </button>
                    <button
                      type="button"
                      onClick={() => speakWord(primaryEntry.word, 0.75)}
                      className="h-10 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold active:scale-95 transition"
                      title="Play clearly at slower speed"
                    >
                      0.75×
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceAccent((a) => (a === "en-GB" ? "en-US" : "en-GB"))}
                      className="h-10 px-2.5 rounded-xl bg-white border border-slate-200 hover:border-brand text-slate-700 text-[11px] font-bold active:scale-95 transition"
                      title="Switch between British (UK) and American (US) voice"
                    >
                      {voiceAccent === "en-GB" ? "UK" : "US"}
                    </button>
                  </div>
                  {phoneticText && <p className="text-sm text-muted mt-1">{phoneticText}</p>}
                  {primaryEntry.origin && (
                    <p className="text-xs text-slate-500 mt-1.5 max-w-2xl">
                      <strong>Origin:</strong> {primaryEntry.origin}
                    </p>
                  )}
                </div>

                {/* Prev / Next right beside Save Word */}
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={goPrevWord}
                    className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1 border border-slate-200 active:scale-95 transition"
                    aria-label="Previous word"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={goNextWord}
                    className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1 border border-slate-200 active:scale-95 transition"
                    aria-label="Next word"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleSaveCurrent}
                    className={`shrink-0 h-11 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 border transition active:scale-95 ${
                      isSaved(primaryEntry.word)
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-900 text-white border-slate-900 hover:bg-slate-800"
                    }`}
                  >
                    {isSaved(primaryEntry.word) ? (
                      <>
                        <BookmarkCheck className="w-4 h-4" /> Saved
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" /> Save Word
                      </>
                    )}
                  </button>
                </div>
              </div>

              {localEnrichmentForLookup && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 inline-flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-600" /> IELTS Band 8+ Usage Tip
                  </div>
                  <p className="text-sm font-medium text-amber-950 leading-relaxed">
                    {localEnrichmentForLookup.usageTip}
                  </p>
                </div>
              )}

              {(mergedSynonyms.length > 0 || mergedAntonyms.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mergedSynonyms.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                        Synonyms — Tap any to look up ({mergedSynonyms.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {mergedSynonyms.map((syn) => (
                          <button
                            key={syn}
                            type="button"
                            onClick={() => lookupWord(syn)}
                            className="px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100 active:scale-95 transition"
                          >
                            {syn}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {mergedAntonyms.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                        Antonyms — Opposites ({mergedAntonyms.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {mergedAntonyms.map((ant) => (
                          <button
                            key={ant}
                            type="button"
                            onClick={() => lookupWord(ant)}
                            className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 hover:bg-rose-100 active:scale-95 transition"
                          >
                            {ant}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-5 pt-2 border-t border-slate-100">
                {primaryEntry.meanings.map((meaning, mIdx) => (
                  <div key={`${meaning.partOfSpeech}-${mIdx}`} className="space-y-2.5">
                    <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-brand-soft text-brand">
                      {meaning.partOfSpeech}
                    </span>
                    <ol className="space-y-3">
                      {meaning.definitions.slice(0, 6).map((d, dIdx) => (
                        <li
                          key={dIdx}
                          className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 flex items-start gap-3"
                        >
                          <span className="h-6 w-6 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-brand flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                            {dIdx + 1}
                          </span>
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-semibold text-ink leading-relaxed">
                              {d.definition}
                            </p>
                            {d.example && (
                              <p className="text-xs text-slate-600 italic leading-relaxed">
                                &ldquo;{d.example}&rdquo;
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>

              {localEnrichmentForLookup && (
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    6 Ready-to-Use IELTS Examples ({primaryEntry.word})
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {localEnrichmentForLookup.examples.map((ex, i) => (
                      <div key={i} className="rounded-2xl bg-indigo-50/45 border border-indigo-200/70 p-3.5">
                        <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white text-brand border border-indigo-200 mb-1">
                          {ex.context}
                        </span>
                        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{ex.sentence}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!localEnrichmentForLookup && allDictExamples.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    More Real Usage Sentences
                  </div>
                  {allDictExamples.slice(0, 6).map((ex, i) => (
                    <p key={i} className="text-xs sm:text-sm text-slate-700 pl-3 border-l-2 border-indigo-300 leading-relaxed">
                      <span className="text-[10px] font-bold uppercase text-brand mr-1.5">
                        {ex.partOfSpeech}
                      </span>
                      {ex.sentence}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: CURATED 40 BAND 8+ DEEP PACK (PostgreSQL SRS) */}
      {mode === "ielts40" && activeCard && (
        <div className="space-y-4">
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
                  {flipped ? "Quiz Mode" : "Show Details"}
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
                      idx === vocabIdx ? "bg-brand text-white" : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item.word}
                  </button>
                ))}
              </div>
            )}

            <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-card space-y-5">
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
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
                      {activeCard.word}
                    </h2>
                    <button
                      type="button"
                      onClick={() => speakWord(activeCard.word)}
                      className="h-9 px-3 rounded-xl bg-brand-soft text-brand text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Volume2 className="w-4 h-4" /> Hear
                    </button>
                  </div>
                  <p className="text-sm text-muted mt-1">{activeCard.phonetic}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setVocabIdx((i) => (i - 1 + filteredVocab.length) % filteredVocab.length)}
                    className="h-10 w-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setVocabIdx((i) => (i + 1) % filteredVocab.length)}
                    className="h-10 w-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition"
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
                    Tap to reveal Meaning, Synonyms & {curatedExamples.length} Examples
                  </div>
                </button>
              ) : (
                <div className="space-y-5 pt-2 border-t border-slate-100">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                      Meaning
                    </div>
                    <p className="text-base sm:text-[17px] font-bold text-ink leading-snug">
                      {extra?.meaning || activeCard.definition}
                    </p>
                  </div>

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

                  {extra && (
                    <div className="space-y-3">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                          Synonyms ({extra.synonyms.length}) — Tap any to search live
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {extra.synonyms.map((syn) => (
                            <button
                              key={syn}
                              type="button"
                              onClick={() => lookupWord(syn)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100 active:scale-95 transition"
                            >
                              {syn}
                            </button>
                          ))}
                        </div>
                      </div>
                      {extra.antonyms.length > 0 && (
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
                            Opposite Words
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {extra.antonyms.map((ant) => (
                              <button
                                key={ant}
                                type="button"
                                onClick={() => lookupWord(ant)}
                                className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 hover:bg-rose-100 transition"
                              >
                                {ant}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2.5">
                      Real Usage Examples ({curatedExamples.length})
                    </div>
                    <div className="space-y-2.5">
                      {curatedExamples.map((ex, i) => (
                        <div key={i} className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-start gap-3">
                          <span className="h-6 w-6 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-brand flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                            {i + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-100/70 text-brand mb-1">
                              {ex.context}
                            </span>
                            <p className="text-sm text-slate-800 leading-relaxed">{ex.sentence}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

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
          </div>
        </div>
      )}

      {/* MODE 3: SAVED PERSONAL WORD BANK */}
      {mode === "saved" && (
        <div className="space-y-3">
          {savedWords.length === 0 ? (
            <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center space-y-2">
              <Bookmark className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="font-bold text-ink">No saved words yet</p>
              <p className="text-xs text-muted">
                Browse <strong>IELTS Important</strong> or <strong>All English</strong> and tap <strong>Save Word</strong> to build your personal list!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {savedWords.map((sw) => (
                <div key={sw.word} className="rounded-2xl bg-white border border-slate-200 p-4 shadow-card space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => lookupWord(sw.word)}
                        className="text-lg font-extrabold text-ink hover:text-brand capitalize text-left"
                      >
                        {sw.word}
                      </button>
                      <div className="text-[11px] text-muted">
                        {sw.phonetic} {sw.partOfSpeech ? `· ${sw.partOfSpeech}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSaved(sw.word)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs font-medium text-slate-700 leading-relaxed">{sw.definition}</p>
                  {sw.example && <p className="text-xs italic text-slate-500">&ldquo;{sw.example}&rdquo;</p>}
                  {sw.synonyms.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {sw.synonyms.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => lookupWord(s)}
                          className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="text-center pt-2">
            <Link href="/grammar" className="text-xs font-bold text-brand hover:underline">
              Want to master all 10 word creation types & 12 tenses? Open Grammar Lab →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
