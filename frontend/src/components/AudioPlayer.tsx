"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, RotateCw, Headphones, Lock, Unlock, Volume2 } from "lucide-react";
import { formatSeconds } from "@/lib/api";

interface AudioPlayerProps {
  src: string;
  fallbackSrc?: string | null;
  title: string;
  source?: string | null;
  accent?: string | null;
  initialDuration?: number | null;
}

const SPEEDS = [0.75, 1, 1.25, 1.5];

export default function AudioPlayer({
  src,
  fallbackSrc,
  title,
  source,
  accent,
  initialDuration,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeSrc, setActiveSrc] = useState(src);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration || 0);
  const [speed, setSpeed] = useState(1);
  const [examLock, setExamLock] = useState(false);
  const [completedOnce, setCompletedOnce] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setActiveSrc(src);
    setIsPlaying(false);
    setCurrentTime(0);
    setCompletedOnce(false);
    setErrorMsg(null);
  }, [src]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (examLock && completedOnce) return;
    try {
      if (isPlaying) {
        el.pause();
        setIsPlaying(false);
      } else {
        await el.play();
        setIsPlaying(true);
      }
    } catch {
      if (fallbackSrc && activeSrc !== fallbackSrc) {
        setActiveSrc(fallbackSrc);
        setErrorMsg("Switched to live BBC HTTPS backup stream.");
      } else {
        setErrorMsg("Tap play again or check network connection for audio playback.");
      }
    }
  };

  const skip = (delta: number) => {
    const el = audioRef.current;
    if (!el || examLock) return;
    el.currentTime = Math.max(0, Math.min(duration || 0, el.currentTime + delta));
    setCurrentTime(el.currentTime);
  };

  const onSeek = (val: number) => {
    const el = audioRef.current;
    if (!el || examLock) return;
    el.currentTime = val;
    setCurrentTime(val);
  };

  const handleAudioError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      setErrorMsg("Using BBC HTTPS backup stream.");
    } else {
      setErrorMsg("Unable to load audio stream right now.");
    }
  };

  const isLocal = activeSrc?.startsWith("/audio/");

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 shadow-card border border-indigo-800/40">
      <audio
        ref={audioRef}
        src={activeSrc}
        preload="metadata"
        playsInline
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || initialDuration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setCompletedOnce(true);
        }}
        onError={handleAudioError}
      />

      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-11 w-11 shrink-0 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
            <Headphones className="w-5 h-5 text-sky-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/25">
                {isLocal ? "Offline MP3" : "BBC HTTPS Stream"}
              </span>
              {accent && (
                <span className="text-[10px] font-medium text-slate-300 truncate">{accent}</span>
              )}
            </div>
            <h3 className="font-bold text-sm sm:text-base mt-1 leading-snug truncate">{title}</h3>
            {source && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{source}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExamLock((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition active:scale-95 ${
            examLock
              ? "bg-amber-500/20 text-amber-200 border-amber-400/40"
              : "bg-white/10 text-slate-200 border-white/15 hover:bg-white/15"
          }`}
          title="Lock rewind & single-play like the real IELTS exam"
        >
          {examLock ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{examLock ? "Exam Lock" : "Free Replay"}</span>
        </button>
      </div>

      {/* Scrub bar */}
      <div className="mb-3">
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.5}
          value={currentTime}
          disabled={examLock}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="audio-slider w-full disabled:opacity-50"
          aria-label="Audio progress"
        />
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 tabular-nums mt-1.5">
          <span>{formatSeconds(currentTime)}</span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Volume2 className="w-3 h-3" /> {formatSeconds(duration)}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={examLock}
            onClick={() => skip(-10)}
            className="h-11 w-11 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-35 flex items-center justify-center active:scale-95 transition"
            aria-label="Back 10 seconds"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            disabled={examLock && completedOnce}
            className="h-12 px-5 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-indigo-900/50 active:scale-95 transition"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
            <span>{examLock && completedOnce ? "Played" : isPlaying ? "Pause" : "Play Audio"}</span>
          </button>
          <button
            type="button"
            disabled={examLock}
            onClick={() => skip(10)}
            className="h-11 w-11 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-35 flex items-center justify-center active:scale-95 transition"
            aria-label="Forward 10 seconds"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        {/* Speed selector */}
        <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-bold tabular-nums transition ${
                speed === s ? "bg-white text-indigo-950 shadow-sm" : "text-slate-300 hover:text-white"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <p className="mt-2.5 text-[11px] text-amber-200 bg-amber-500/15 px-3 py-1.5 rounded-lg border border-amber-400/25">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
