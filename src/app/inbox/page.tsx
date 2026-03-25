"use client";

import { useEffect, useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { DashboardFrame } from "@/components/dashboard-frame";
import { supabase } from "@/lib/supabase";
import { Building2, CircleDot, Flag, ListChecks, SmilePlus } from "lucide-react";

type Status = "new" | "in_progress" | "closed";
type Sentiment = "positive" | "negative";

interface FeedbackItem {
  id: string;
  content: string;
  status: Status;
  sentiment: Sentiment;
  aiPriority: number;
  aiDepartment: string;
  aiActions: string[];
  created_at: string;
}

const folders: { key: Status; label: string }[] = [
  { key: "new",         label: "Open"        },
  { key: "in_progress", label: "In Progress" },
  { key: "closed",      label: "Closed"      },
];

const fallbackAction = "Переглянути звернення вручну та призначити відповідального.";

const getPriorityBadge = (priority: number) => {
  if (priority === 1) return "bg-red-600 text-white";
  if (priority === 2) return "bg-orange-500 text-white";
  if (priority === 3) return "bg-amber-100 text-amber-700";
  if (priority === 4) return "bg-slate-100 text-slate-600";
  return "bg-sky-100 text-sky-700"; // P5
};

const getSentimentBadge = (sentiment: Sentiment) => {
  if (sentiment === "positive") return "bg-emerald-100 text-emerald-700";
  return "bg-red-100 text-red-700"; // negative
};

const normalizeSentiment = (value: unknown): Sentiment => {
  const normalized = String(value ?? "").toLowerCase();
  if (normalized === "positive") return "positive";
  return "negative"; // neutral, unknown, or explicit negative all map to negative
};

const parseActions = (raw: unknown): string[] => {
  if (Array.isArray(raw)) {
    const steps = raw.map((item) => String(item).trim()).filter(Boolean);
    return steps.length > 0 ? steps : [fallbackAction];
  }

  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [fallbackAction];
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) {
        const steps = parsed.map((item) => String(item).trim()).filter(Boolean);
        return steps.length > 0 ? steps : [fallbackAction];
      }
    } catch {
      // ignore parse errors and use regex fallback below
    }
    const split = trimmed
      .split(/(?=\d+[\.\)])/)
      .map((item) => item.replace(/^\d+[\.\)]\s*/, "").trim())
      .filter(Boolean);
    return split.length > 0 ? split : [trimmed];
  }

  return [fallbackAction];
};

function FeedbackCard({
  item,
  onStatusChange,
}: {
  item: FeedbackItem;
  onStatusChange: (id: string, newStatus: Status) => Promise<boolean>;
}) {
  const [optimisticStatus, setOptimisticStatus] = useState<Status>(item.status);

  const handleClick = async (newStatus: Status) => {
    if (newStatus === optimisticStatus) return;
    const prev = optimisticStatus;
    setOptimisticStatus(newStatus);
    const ok = await onStatusChange(item.id, newStatus);
    if (!ok) setOptimisticStatus(prev);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 0.95,
        height: 0,
        marginTop: 0,
        marginBottom: 0,
        paddingTop: 0,
        paddingBottom: 0,
        overflow: "hidden",
        transition: { duration: 0.2, ease: "easeOut" },
      }}
      transition={{
        layout: { type: "spring", stiffness: 350, damping: 30 },
        opacity: { duration: 0.2 },
      }}
      className="rounded-3xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-800 shadow-sm transition-shadow duration-300 ease-out hover:border-orange-200 hover:shadow-lg"
    >
      {/* Card header: badges left, status toggle top-right */}
      <div className="flex items-start justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${getPriorityBadge(item.aiPriority)}${item.aiPriority === 1 ? " animate-pulse" : ""}`}>
            <Flag className="h-3.5 w-3.5" />
            P{item.aiPriority}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-violet-700">
            <Building2 className="h-3.5 w-3.5" />
            {item.aiDepartment}
          </span>
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${getSentimentBadge(item.sentiment)}`}>
            <SmilePlus className="h-3.5 w-3.5" />
            {item.sentiment}
          </span>
        </div>
        <div className="flex-shrink-0 ml-4">
          <div className="flex bg-slate-100/80 p-1 rounded-lg">
            {folders.map((folder) => {
              const isActive = optimisticStatus === folder.key;
              const dotColor =
                folder.key === "new"
                  ? "bg-sky-400"
                  : folder.key === "in_progress"
                    ? "bg-amber-400"
                    : "bg-emerald-400";
              return (
                <button
                  key={folder.key}
                  type="button"
                  onClick={() => handleClick(folder.key)}
                  className={
                    isActive
                      ? "bg-white text-slate-900 shadow-sm rounded-md text-xs font-bold px-3 py-1.5 transition-all inline-flex items-center gap-1.5"
                      : "text-slate-500 hover:text-slate-700 text-xs font-semibold px-3 py-1.5 transition-all rounded-md inline-flex items-center gap-1.5"
                  }
                >
                  {isActive && (
                    <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColor}`} />
                  )}
                  {folder.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-1">
        <span className="text-xs font-semibold text-slate-400">
          {new Date(item.created_at).toLocaleString()}
        </span>
        <h2 className="max-w-3xl text-[17px] font-semibold leading-relaxed text-slate-900 mb-4">
          {item.content}
        </h2>
      </div>

      <div className="mt-4 rounded-xl border border-orange-100 bg-orange-50/60 p-4">
        <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-orange-600">
          <ListChecks className="h-4 w-4" />
          AI Action Steps
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm font-medium text-slate-700">
          {item.aiActions.map((step, index) => (
            <li key={`${item.id}-step-${index}`}>
              <span className="inline-flex items-start gap-1.5">
                <CircleDot className="mt-1 h-3.5 w-3.5 shrink-0 text-orange-500" />
                <span>{step}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}

export default function InboxPage() {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [activeFolder, setActiveFolder] = useState<Status>("new");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Mark all unread new tickets as read the moment management opens the inbox
  useEffect(() => {
    const markAsRead = async () => {
      await supabase
        .from("feedbacks")
        .update({ is_read: true })
        .eq("status", "new")
        .or("is_read.eq.false,is_read.is.null");
      window.dispatchEvent(new Event("force_badge_update"));
    };
    void markAsRead();
  }, []);

  useEffect(() => {
    const loadFeedbacks = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const { data, error } = await supabase
          .from("feedbacks")
          .select("id, content, ai_sentiment, ai_priority, ai_department, ai_actions, status, created_at")
          .order("ai_priority", { ascending: true })
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        const normalized = (data ?? []).map((item) => ({
          id: String(item.id ?? crypto.randomUUID()),
          content: String(item.content ?? "Без тексту звернення"),
          status:
            item.status === "in_progress" || item.status === "closed" || item.status === "new"
              ? item.status
              : "new",
          sentiment: normalizeSentiment(item.ai_sentiment),
          aiPriority: Number(item.ai_priority) || 5,
          aiDepartment:
            typeof item.ai_department === "string" && item.ai_department.trim()
              ? item.ai_department
              : "General",
          aiActions: parseActions(item.ai_actions),
          created_at:
            typeof item.created_at === "string" && item.created_at
              ? item.created_at
              : new Date().toISOString(),
        }));

        setFeedbacks(normalized);
        window.dispatchEvent(new Event("insights_updated"));
      } catch (error) {
        console.error(error);
        setErrorMessage("Не вдалося завантажити Inbox.");
        setFeedbacks([]);
      } finally {
        setIsLoading(false);
      }
    };

    void loadFeedbacks();
  }, []);

  // Mark all unread "new" tickets as read whenever the Open folder is active
  useEffect(() => {
    if (activeFolder !== "new") return;
    const markAsRead = async () => {
      await supabase
        .from("feedbacks")
        .update({ is_read: true })
        .eq("status", "new")
        .or("is_read.eq.false,is_read.is.null");
      window.dispatchEvent(new Event("force_badge_update"));
    };
    void markAsRead();
  }, [activeFolder]);

  const handleStatusChange = async (id: string, newStatus: Status): Promise<boolean> => {
    const { error } = await supabase
      .from("feedbacks")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      console.error("Status update failed:", error);
      toast.error("Не вдалося оновити статус. Спробуйте ще раз.");
      return false;
    }

    setFeedbacks((prev) =>
      prev.map((feedback) =>
        feedback.id === id ? { ...feedback, status: newStatus } : feedback,
      ),
    );
    toast.success("Статус оновлено!");
    return true;
  };

  const visible = useMemo(
    () =>
      feedbacks.filter(
        (item) => item.status === activeFolder,
      ),
    [feedbacks, activeFolder],
  );

  return (
    <DashboardFrame>
      <div className="mx-auto flex max-w-7xl gap-6 px-6 py-10 pb-20">
        <aside className="hidden w-60 shrink-0 flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-5 text-sm text-slate-700 shadow-sm md:flex">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
            Папки
          </h2>
          {folders.map((folder) => {
            const count = feedbacks.filter(
              (i) => i.status === folder.key,
            ).length;
            const active = activeFolder === folder.key;
            return (
              <button
                key={folder.key}
                type="button"
                onClick={() => setActiveFolder(folder.key)}
                className={`mb-1 flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left text-[18px] font-semibold transition-all duration-300 ${
                  active
                    ? "bg-orange-500 text-white shadow-[0_10px_24px_rgba(249,115,22,0.35)]"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{folder.label}</span>
                <span
                  className={`ml-2 inline-flex min-w-[24px] items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold ${
                    active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </aside>

        <section className="flex-1">
          <header className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {folders.find((f) => f.key === activeFolder)?.label}
              </h1>
              <p className="text-sm text-slate-600">
                Розумний Inbox із пріоритетами, департаментами та діями від AI.
              </p>
            </div>
          </header>

          {errorMessage ? (
            <div className="flex min-h-[280px] items-center justify-center rounded-3xl border border-red-200 bg-red-50 text-sm font-medium text-red-700">
              {errorMessage}
            </div>
          ) : isLoading ? (
            <div className="flex min-h-[280px] items-center justify-center rounded-3xl border border-slate-200 bg-white text-sm text-slate-500">
              Завантаження...
            </div>
          ) : visible.length === 0 ? (
            <div className="flex min-h-[280px] items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white text-sm text-slate-500">
              {feedbacks.length === 0
                ? "Поки що немає звернень. Офіс мовчить — це теж сигнал."
                : "У цій папці зараз немає тікетів."}
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {visible.map((item) => (
                  <FeedbackCard
                    key={item.id}
                    item={item}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>
    </DashboardFrame>
  );
}
