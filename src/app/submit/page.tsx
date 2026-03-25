"use client";

import { FormEvent, useState } from "react";
import confetti from "canvas-confetti";
import { DashboardFrame } from "@/components/dashboard-frame";
import { supabase } from "@/lib/supabase";
import { analyzeFeedback } from "@/app/actions/analyze-feedback";
import { CheckCircle2, Loader2, Shield, Sparkles } from "lucide-react";

export default function SubmitPage() {
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage("");
    setIsSubmitted(false);

    try {
      // Step 1: loading on
      setIsLoading(true);

      // Step 2: run AI — returns an array of tickets (ticket-splitting for mixed feedback)
      const tickets = await analyzeFeedback(trimmed);

      // Step 3: insert one DB row per ticket; all rows share the same original content
      const rows = tickets.map((t) => ({
        content: t.extracted_text || trimmed,
        ai_sentiment: t.sentiment,
        ai_priority: t.priority,
        ai_department: t.department,
        ai_actions: t.actions,
        status: "new",
      }));

      const { error } = await supabase.from("feedbacks").insert(rows);

      if (error) throw error;

      // Step 4: show success screen; confetti fires as it mounts
      setIsSubmitted(true);
      requestAnimationFrame(() => {
        confetti({
          particleCount: 240,
          spread: 120,
          origin: { y: 0.6 },
          startVelocity: 48,
          scalar: 1.1,
          ticks: 180,
          colors: ["#ff8c00", "#fb923c", "#facc15", "#3b82f6", "#0ea5e9", "#ffffff"],
        });
      });

      // Step 5: clear form + bump unread badge
      setContent("");
      const currentUnread = Number.parseInt(localStorage.getItem("unread_count") || "0", 10);
      const safeUnread = Number.isFinite(currentUnread) ? currentUnread : 0;
      localStorage.setItem("unread_count", String(safeUnread + 1));
      window.dispatchEvent(new Event("insights_updated"));
    } catch (error) {
      console.error("Submit failed:", error);
      const message = error instanceof Error ? error.message : "Не вдалося зберегти фідбек. Спробуйте ще раз.";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardFrame>
      <div className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-16">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-80 w-80 rounded-full bg-orange-500/10 blur-3xl" />
        </div>

        <div className="relative w-full max-w-4xl">
          <div className="mb-8 flex items-center justify-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ea580c] text-2xl font-black text-white shadow-lg">
              IH
            </div>
            <div className="leading-tight text-center md:text-left">
              <div className="text-2xl font-black tracking-tight text-slate-900">
                InsightHub
              </div>
              <div className="text-sm font-medium text-slate-500">
                Канал дії для голосу вашого офісу
              </div>
            </div>
          </div>

          <div className="w-full max-w-2xl mx-auto bg-white rounded-[2rem] border border-slate-200 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08)] p-8 sm:p-10">
            {isSubmitted ? (
              <div className="rounded-[28px] border border-emerald-200 bg-emerald-50 p-10 text-center shadow-sm animate-in fade-in zoom-in-95 duration-500">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500 shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-3xl font-black leading-tight tracking-tight text-emerald-700">
                  Дякую за фідбек!
                </h3>
                <p className="mx-auto mt-4 max-w-lg text-lg font-medium leading-relaxed text-slate-600">
                  Ваш запит буде проаналізовано та передано вашому керівництву. Ми вже працюємо над цим.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setErrorMessage("");
                  }}
                  className="mt-8 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-8 py-3 text-base font-bold text-white shadow-md transition hover:bg-emerald-700 active:scale-95"
                >
                  Створити новий запит
                </button>
                <div className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-slate-600">
                  <Shield className="h-4 w-4 text-emerald-500" />
                  Анонімний канал фідбеку для співробітників
                </div>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="feedback-content" className="text-sm font-semibold text-slate-700">
                    Ваш фідбек
                  </label>
                  <textarea
                    id="feedback-content"
                    rows={6}
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Опишіть проблему, ідею або пропозицію..."
                    className="mt-2 w-full resize-y rounded-2xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-[#ea580c] focus:ring-2 focus:ring-orange-200"
                  />
                </div>

                {errorMessage && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !content.trim()}
                  className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 px-6 text-base font-semibold text-white shadow-md transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Аналізуємо та зберігаємо...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Надіслати в InsightHub
                    </>
                  )}
                </button>

                <div className="pt-2 flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <Shield className="h-4 w-4 text-emerald-500" />
                  Анонімний канал фідбеку для співробітників
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </DashboardFrame>
  );
}
