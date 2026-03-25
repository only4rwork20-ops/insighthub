"use client";

import { useState, useRef } from "react";
import confetti from "canvas-confetti";
import { useRole } from "@/components/role-context";
import { AnalysisResult } from "@/app/actions/analyze";
import { Loader2, CheckCircle2, Shield } from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  categoryColors,
  priorityStyles,
  sentimentStyles,
} from "@/lib/constants";

export function AiInputCard({ onAnalyze }: { onAnalyze: (text: string) => Promise<AnalysisResult[]> }) {
  const { role, setRole } = useRole();
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [results, setResults] = useState<AnalysisResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const toActionSteps = (actionItem: string) =>
    actionItem
      .split(/(?=\d+[\.\)])/)
      .map((step) => step.replace(/^\d+[\.\)]\s*/, "").trim())
      .filter(Boolean);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (error) {
      setError(null);
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleProcess = async () => {
    if (!text.trim()) return;
    const sourceText = text.trim();
    setIsLoading(true);
    setResults(null);

    try {
      const data = await onAnalyze(sourceText);

      if (role === "employee") {
        const rows = data.map((item) => ({
          content: sourceText,
          status: "new",
          sentiment: item.sentiment.toLowerCase(),
          ai_sentiment: item.sentiment,
          ai_priority: item.priority,
          ai_department: item.category,
          ai_actions: toActionSteps(item.actionItem),
          ai_summary: item.summary,
        }));
        const { error: insertError } = await supabase.from("feedbacks").insert(rows);
        if (insertError) {
          throw insertError;
        }

        const currentUnread = Number.parseInt(
          localStorage.getItem("unread_count") || "0",
          10,
        );
        const safeUnread = Number.isFinite(currentUnread) ? currentUnread : 0;
        localStorage.setItem(
          "unread_count",
          (safeUnread + rows.length).toString(),
        );
        window.dispatchEvent(new Event("insights_updated"));

        confetti({
          particleCount: 220,
          spread: 120,
          origin: { y: 0.6 },
          startVelocity: 45,
          scalar: 1.1,
          ticks: 180,
          colors: [
            "#ff8c00",
            "#fb923c",
            "#facc15",
            "#3b82f6",
            "#0ea5e9",
            "#a855f7",
            "#ec4899",
            "#ffffff",
          ],
        });

        setIsSubmitted(true);
        setText("");
      } else {
        setResults(data);
      }
    } catch (err) {
      console.error("Помилка під час аналізу:", err);
      setError(
        "Сталася помилка під час аналізу. Спробуйте ще раз або зверніться до адміністратора.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const formatActionItems = (actionItem: string) => {
    if (!actionItem) return null;
    return actionItem.split(/(?=\d+[\.\)])/).map((part, index) => (
      <span key={index} className="block mb-2 last:mb-0">
        {part.trim()}
      </span>
    ));
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 pb-20">

      <div className="flex w-full justify-center mb-8">
        <div className="bg-slate-100/80 p-1.5 rounded-2xl inline-flex">
          <button
            type="button"
            onClick={() => { setRole("employee"); setIsSubmitted(false); setResults(null); }}
            className={role === "employee"
              ? "bg-white shadow-sm text-slate-900 font-semibold rounded-xl px-8 py-2.5 transition-all"
              : "text-slate-500 font-medium hover:text-slate-700 px-8 py-2.5 rounded-xl transition-all"}
          >
            Employee
          </button>
          <button
            type="button"
            onClick={() => { setRole("management"); setIsSubmitted(false); setResults(null); }}
            className={role === "management"
              ? "bg-white shadow-sm text-slate-900 font-semibold rounded-xl px-8 py-2.5 transition-all"
              : "text-slate-500 font-medium hover:text-slate-700 px-8 py-2.5 rounded-xl transition-all"}
          >
            Management
          </button>
        </div>
      </div>

      {isSubmitted && role === "employee" ? (
        <div className="border border-emerald-200 rounded-[32px] p-12 bg-emerald-50 shadow-sm text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/20">
            <CheckCircle2 className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-3xl font-black text-emerald-600 mb-4 tracking-tight">Дякую за фідбек!</h3>
          <p className="text-slate-600 text-lg max-w-lg mx-auto font-medium">Ваш запит буде проаналізовано та передано вашому керівництву. Ми вже працюємо над цим.</p>
          <button
            onClick={() => setIsSubmitted(false)}
            className="mt-10 px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-md active:scale-95"
          >
            Створити новий запит
          </button>
        </div>
      ) : (
        <div className="relative rounded-2xl border border-slate-200 bg-slate-50/50 p-1">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleInput}
            rows={3}
            placeholder={
              role === "employee"
                ? "Опишіть вашу проблему, скаргу або ідею тут..."
                : "Вставте нотатки, листи або сирі дані для аналітики менеджменту..."
            }
            className="w-full bg-transparent p-5 text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none overflow-hidden leading-relaxed text-xl"
          />
          <div className="px-5 pb-5">
            {error && (
              <div className="mb-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}
            <div className="flex justify-between items-center pt-5">
              <p className="text-[13px] font-medium text-slate-500 flex items-center">
                {role === "employee" ? (
                  <>
                    <Shield className="w-4 h-4 text-emerald-500 mr-2 shrink-0" strokeWidth={2.5} />
                    Портал анонімного фідбеку співробітників
                  </>
                ) : (
                  "Панель аналітики для керівництва"
                )}
              </p>
              <button
                onClick={handleProcess}
                disabled={isLoading || !text.trim()}
                className="flex items-center gap-2 min-w-[180px] justify-center text-sm font-bold px-6 py-2.5 rounded-xl transition-all active:scale-95 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed bg-orange-600 hover:bg-orange-700 text-white shadow-md"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Обробка...
                  </>
                ) : role === "employee" ? (
                  "Надіслати в InsightHub"
                ) : (
                  "Запустити аналітику ШІ"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {!isSubmitted && results && role === "management" && (
        <div
          ref={resultsRef}
          className="space-y-8 mt-10"
        >
          {results.map((item) => (
            <div key={item.id} className="border border-slate-200 p-8 rounded-[24px] bg-white shadow-sm transition-all duration-300 hover:shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-4 mb-6">
                <span className={`px-4 py-1.5 text-[10px] font-black rounded-full border uppercase tracking-widest ${categoryColors[item.category] || categoryColors.Ops}`}>
                  {item.category}
                </span>

                {item.sentiment !== "Positive" && (
                  <span className={`px-4 py-1.5 text-[10px] font-black rounded-full border uppercase tracking-widest ${priorityStyles[item.priority.toString()] || priorityStyles["5"]}`}>
                    Priority P{item.priority}
                  </span>
                )}

                <div className="h-px flex-grow bg-zinc-100"></div>
                <span className={`px-4 py-1.5 text-[10px] font-black rounded-full border uppercase tracking-widest ${sentimentStyles[item.sentiment]}`}>
                  {item.sentiment}
                </span>
              </div>
              <h4 className="text-xl font-bold mb-6 text-slate-900 leading-tight">{item.summary}</h4>
              <div className="border-l-4 border-orange-600 p-6 bg-zinc-50 rounded-r-xl">
                <p className="text-orange-500 text-[10px] font-black uppercase tracking-[0.2em] mb-3">Tactical Response</p>
                <div className="text-lg text-slate-700 leading-relaxed font-medium">
                  {formatActionItems(item.actionItem)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
