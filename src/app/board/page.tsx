"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, Clock3, Loader2 } from "lucide-react";
import { DashboardFrame } from "@/components/dashboard-frame";
import { supabase } from "@/lib/supabase";

type Status = "new" | "in_progress" | "closed";

type BoardCard = {
  id: string;
  content: string;
  status: Status;
  aiPriority: number;
  createdAt: string;
};

const columns: { key: Status; label: string; icon: typeof Circle; dot: string }[] = [
  { key: "new",         label: "Open",        icon: Circle,       dot: "bg-sky-400" },
  { key: "in_progress", label: "In Progress",  icon: Clock3,       dot: "bg-amber-400" },
  { key: "closed",      label: "Closed",       icon: CheckCircle2, dot: "bg-emerald-400" },
];

export default function BoardPage() {
  const [cards, setCards] = useState<BoardCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const { data, error } = await supabase
          .from("feedbacks")
          .select("id, content, status, ai_priority, created_at")
          .order("created_at", { ascending: false });

        if (error) throw error;

        const mapped = (data ?? []).map((item) => ({
          id: String(item.id ?? crypto.randomUUID()),
          content: String(item.content ?? "Звернення без тексту"),
          status:
            item.status === "in_progress" || item.status === "closed"
              ? item.status
              : "new",
          aiPriority:
            typeof item.ai_priority === "number" && item.ai_priority >= 1 && item.ai_priority <= 3
              ? item.ai_priority
              : 2,
          createdAt:
            typeof item.created_at === "string" && item.created_at
              ? item.created_at
              : new Date().toISOString(),
        }));

        setCards(mapped);
      } catch (err) {
        console.error("Board load error:", err);
        setErrorMessage("Не вдалося завантажити Transparency Board.");
        setCards([]);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  const grouped = useMemo(
    () =>
      columns.reduce(
        (acc, col) => ({
          ...acc,
          [col.key]: cards.filter((c) => c.status === col.key),
        }),
        {} as Record<Status, BoardCard[]>,
      ),
    [cards],
  );

  return (
    <DashboardFrame>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 pb-20">
        <div className="flex flex-col items-start gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Transparency Board
          </h1>
          <div className="max-w-2xl text-left mb-6">
            <p className="text-sm font-medium leading-relaxed text-slate-600">
              Тут можна відстежити реальний шлях кожного звернення — від моменту надсилання до фінального рішення. Ніяких «чорних дір» та ігнорованих повідомлень.
            </p>
          </div>
        </div>

        {isLoading && (
          <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-200 bg-white text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Завантаження...
          </div>
        )}

        {errorMessage && !isLoading && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        {!isLoading && !errorMessage && (
          <div className="grid gap-5 md:grid-cols-3">
            {columns.map((col) => {
              return (
                <section
                  key={col.key}
                  className="flex flex-col gap-4 rounded-3xl bg-slate-50/60 border border-slate-200/60 p-5 min-h-[500px] backdrop-blur-sm overflow-visible"
                >
                  <header className="mb-3 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-700">
                        {col.label}
                      </h2>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {grouped[col.key]?.length ?? 0}
                    </span>
                  </header>

                  <div className="mt-1 flex-1 space-y-3 overflow-y-auto overflow-x-visible pr-1 min-h-0 pt-4">
                    <AnimatePresence initial={false}>
                      {grouped[col.key]?.map((item) => (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ type: "spring", stiffness: 260, damping: 24 }}
                          className="relative z-10 hover:z-[50] bg-white border border-slate-200 shadow-sm hover:shadow-md rounded-2xl p-4 transition-all"
                        >
                          <h3 className="text-[15px] font-bold text-slate-900 leading-snug line-clamp-3">
                            {item.content}
                          </h3>

                          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="text-[11px] font-bold text-slate-400">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shrink-0 ${
                                item.aiPriority === 1
                                  ? "bg-red-50 text-red-600 border border-red-100"
                                  : item.aiPriority === 2
                                    ? "bg-amber-50 text-amber-600 border border-amber-100"
                                    : "bg-slate-100 text-slate-500 border border-slate-200"
                              }`}
                            >
                              P{item.aiPriority}
                            </span>
                          </div>
                        </motion.article>
                      ))}

                      {grouped[col.key]?.length === 0 && (
                        <motion.div
                          layout
                          className="flex h-24 w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/50 text-xs font-medium text-slate-400"
                        >
                          Наразі немає карток у цій колонці.
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </DashboardFrame>
  );
}
