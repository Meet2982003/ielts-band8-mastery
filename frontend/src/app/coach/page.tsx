"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, Send, Target } from "lucide-react";
import { apiFetch, CoachMessage, DashboardData, formatBand } from "@/lib/api";
import RichText from "@/components/RichText";

const QUICK_PROMPTS = [
  "Check my Band 8 gap",
  "Build my schedule for today",
  "Give me T/F/NG reading rules",
  "How do I hit 8.5 in BBC listening?",
  "Writing Task 2 Band 8 blueprint",
  "Speaking Part 2 fluency formula",
];

export default function CoachPage() {
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [dash, setDash] = useState<DashboardData | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<CoachMessage[]>("/api/coach/messages"),
      apiFetch<DashboardData>("/api/dashboard"),
    ])
      .then(([msgs, d]) => {
        setMessages(msgs);
        setDash(d);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;
    setInput("");
    setSending(true);
    try {
      const res = await apiFetch<{ userMessage: CoachMessage; assistantMessage: CoachMessage }>(
        "/api/coach/chat",
        { method: "POST", body: JSON.stringify({ message: clean }) }
      );
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
    } catch {
      // ignore
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-10.5rem)] lg:h-[calc(100dvh-4.5rem)]">
      {/* Coach Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-brand text-white p-4 shadow-card flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-base leading-tight">Aria — Band 8+ Coach</h1>
            <p className="text-[11px] text-indigo-200 truncate">
              Monitors your scores · Paste any essay (100+ words) for instant grading
            </p>
          </div>
        </div>
        {dash && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-white/12 border border-white/15 shrink-0">
            <Target className="w-3.5 h-3.5 text-emerald-300" />
            Est. {formatBand(dash.currentOverallBand)} / {dash.targetBand.toFixed(1)} · {dash.daysRemaining}d left
          </div>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === "USER" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[90%] sm:max-w-[78%] rounded-2xl px-4 py-3 shadow-sm ${
                m.role === "USER"
                  ? "bg-brand text-white rounded-br-md"
                  : "bg-white border border-slate-200/80 text-slate-800 rounded-bl-md"
              }`}
            >
              {m.role === "USER" ? (
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.content}</p>
              ) : (
                <RichText content={m.content} />
              )}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-xs font-semibold text-muted animate-pulse">
              Aria is analyzing your scores…
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2.5 shrink-0">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            className="shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-brand hover:text-brand active:scale-95 transition"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-end gap-2 bg-white rounded-2xl border border-slate-200 p-2 shadow-card shrink-0"
      >
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          placeholder="Ask Aria anything or paste an essay to grade..."
          className="flex-1 resize-none px-2.5 py-2 text-sm bg-transparent focus:outline-none max-h-28"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="h-10 w-10 rounded-xl bg-brand hover:bg-brand-dark text-white flex items-center justify-center shrink-0 disabled:opacity-40 active:scale-95 transition"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
