"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, Clock3 } from "lucide-react";
import { DashboardFrame } from "@/components/dashboard-frame";
import { supabase } from "@/lib/supabase";

type Status = "new" | "in_progress" | "closed";

type FeedbackCard = {
  id: string;
  content: string;
  status: Status;
  createdAt: string;
};

const columns: { key: Status; label: string; icon: typeof Circle }[] = [
  { key: "new", label: "OPEN", icon: Circle },
  { key: "in_progress", label: "IN PROGRESS", icon: Clock3 },
  { key: "closed", label: "CLOSED", icon: CheckCircle2 },
];

export default function TransparencyPage() {
  const [feedbacks, setFeedbacks] = useState<FeedbackCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const { data, error } = await supabase
          .from("feedbacks")
          .select("id, content, status, created_at, updated_at")
          .order("created_at", { ascending: false });

        if (error) throw error;

        const mapped = (data ?? []).map((item) => ({
          id: String(item.id ?? crypto.randomUUID()),
          content: String(item.content ?? "Звернення без тексту"),
          status:
            item.status === "new" || item.status === "in_progress" || item.status === "closed"
              ? item.status
              : "new",
          createdAt:
            typeof item.created_at === "string" && item.created_at
              ? item.created_at
              : new Date().toISOString(),
        }));

        setFeedbacks(mapped);

        // Weighted stamp — same math as the sidebar so badge = 0 immediately after visit
        const seenWeight = mapped.reduce((acc, item) => {
          if (item.status === "new") return acc;
          return acc + (item.status === "closed" ? 2 : 1);
        }, 0);
        localStorage.setItem("seenBoardWeight", seenWeight.toString());
        window.dispatchEvent(new Event("force_badge_update"));
      } catch (error) {
        console.error(error);
        setErrorMessage("Не вдалося завантажити Transparency Board.");
        setFeedbacks([]);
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
          [col.key]: feedbacks.filter((item) => item.status === col.key),
        }),
        {} as Record<Status, FeedbackCard[]>,
      ),
    [feedbacks],
  );

  return (
    <DashboardFrame title="Transparency Board">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 pb-20">
        <div className="w-full mb-6">
          <p className="max-w-2xl text-sm font-medium leading-relaxed text-slate-600">
            Тут можна відстежити реальний шлях кожного звернення — від моменту надсилання до фінального рішення. Ніяких «чорних дір» та ігнорованих повідомлень.
          </p>
        </div>
        {errorMessage && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-200 bg-white text-sm text-slate-500">
            Завантаження даних...
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {columns.map((col) => {
              const Icon = col.icon;
              return (
                <section
                  key={col.key}
                  className="flex min-h-[500px] flex-col gap-4 overflow-visible rounded-3xl border border-slate-200/60 bg-slate-50/60 p-5 backdrop-blur-sm"
                >
                  <header className="mb-3 flex shrink-0 items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`h-4 w-4 ${
                          col.key === "new"
                            ? "text-sky-500"
                            : col.key === "in_progress"
                              ? "text-amber-500"
                              : "text-emerald-500"
                        }`}
                      />
                      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-700">
                        {col.label}
                      </h2>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {grouped[col.key]?.length || 0}
                    </span>
                  </header>

                  <div className="mt-1 min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-visible pr-1 pt-4">
                    <AnimatePresence initial={false}>
                      {grouped[col.key]?.map((item) => (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ type: "spring", stiffness: 260, damping: 24 }}
                          whileHover={{ scale: 1.015, boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)" }}
                          className="relative z-10 cursor-default rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-300 hover:z-[50] hover:border-orange-200"
                        >
                          <h3 className="line-clamp-3 text-[15px] font-bold leading-snug text-slate-900">
                            {item.content}
                          </h3>
                          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="text-[11px] font-bold text-slate-400">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                                col.key === "new"
                                  ? "border-sky-100 bg-sky-50 text-sky-600"
                                  : col.key === "in_progress"
                                    ? "border-amber-100 bg-amber-50 text-amber-600"
                                    : "border-emerald-100 bg-emerald-50 text-emerald-600"
                              }`}
                            >
                              {col.label}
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
