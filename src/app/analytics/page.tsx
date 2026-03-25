"use client";

import { useEffect, useState, useMemo } from "react";
import { DashboardFrame } from "@/components/dashboard-frame";
import { supabase } from "@/lib/supabase";
import { Calendar, ChevronDown, Inbox, Loader2, CheckCircle2 } from "lucide-react";

type FeedbackRow = {
  id: string;
  status: "new" | "in_progress" | "closed";
  ai_sentiment: string | null;
  ai_department: string | null;
  created_at: string;
};

// HEX кольори для діаграми (відповідають Tailwind класам)
const hexColors: Record<string, string> = {
  HR: "#ec4899",
  Sales: "#06b6d4",
  IT: "#8b5cf6",
  Operations: "#3b82f6",
  Finance: "#10b981",
  Legal: "#f43f5e",
  "Office Management": "#f59e0b",
  "Office Manager": "#f97316",
  Management: "#6366f1",
  Ops: "#71717a",
};

export default function AnalyticsPage() {
  const [feedbacks, setFeedbacks] = useState<FeedbackRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [filterLabel, setFilterLabel] = useState("За весь час");

  const applyDatePreset = (days: number | null, label: string) => {
    if (days === null) {
      setStartDate("");
      setEndDate("");
    } else {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - days);
      setStartDate(start.toISOString().split("T")[0]);
      setEndDate(end.toISOString().split("T")[0]);
    }
    setFilterLabel(label);
    setIsDropdownOpen(false);
  };

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("feedbacks")
          .select("id, status, ai_sentiment, ai_department, created_at")
          .order("created_at", { ascending: false });

        if (error) throw error;

        const normalized = (data ?? []).map((item) => ({
          id: String(item.id),
          status:
            item.status === "in_progress" || item.status === "closed"
              ? item.status
              : "new",
          ai_sentiment:
            typeof item.ai_sentiment === "string" ? item.ai_sentiment.toLowerCase() : null,
          ai_department:
            typeof item.ai_department === "string" && item.ai_department.trim()
              ? item.ai_department
              : null,
          created_at: String(item.created_at ?? new Date().toISOString()),
        }));

        setFeedbacks(normalized);
      } catch (error) {
        console.error("Analytics load error:", error);
        setFeedbacks([]);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  const hasDateFilter = !!startDate || !!endDate;

  const filteredFeedbacks = feedbacks.filter((item) => {
    if (!hasDateFilter) return true;

    const itemDate = new Date(item.created_at);
    itemDate.setHours(0, 0, 0, 0);

    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    if (start) start.setHours(0, 0, 0, 0);
    if (end) end.setHours(23, 59, 59, 999);

    if (start && itemDate < start) return false;
    if (end && itemDate > end) return false;
    return true;
  });

  // Ticket status counts — "new" maps to Open
  const openCount = filteredFeedbacks.filter((i) => i.status === "new").length;
  const inProgressCount = filteredFeedbacks.filter((i) => i.status === "in_progress").length;
  const closedCount = filteredFeedbacks.filter((i) => i.status === "closed").length;

  // Sentiment counts from ai_sentiment field
  const positiveCount = filteredFeedbacks.filter((i) => i.ai_sentiment === "positive").length;
  const negativeCount = filteredFeedbacks.filter((i) => i.ai_sentiment === "negative").length;
  const totalSentiment = positiveCount + negativeCount;
  const posPercent = totalSentiment === 0 ? 0 : (positiveCount / totalSentiment) * 100;
  const negPercent = totalSentiment === 0 ? 0 : (negativeCount / totalSentiment) * 100;

  // Department breakdown from ai_department field
  const chartData = useMemo(() => {
    const deptCounts = filteredFeedbacks.reduce(
      (acc, curr) => {
        const dept = curr.ai_department ?? "Unknown";
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(deptCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({
        label,
        value,
        color: hexColors[label] ?? hexColors["Ops"],
      }));
  }, [filteredFeedbacks]);

  const totalFeedback = filteredFeedbacks.length;
  const topDept = chartData.length > 0 ? chartData[0].label : "None";

  // Рендер SVG кільцевої діаграми (Donut Chart)
  const renderDonutChart = () => {
    if (totalFeedback === 0) {
      return (
        <div className="mx-auto flex h-56 w-56 items-center justify-center rounded-full border-8 border-slate-100">
          <span className="text-slate-400 text-sm font-medium">No Data</span>
        </div>
      );
    }

    let cumulativePercent = 0;
    return (
      <div className="relative mx-auto h-64 w-64 flex-shrink-0">
        {/* ОНОВЛЕНО: Збільшено viewBox з "0 0 32 32" на "0 0 40 40", щоб товщина графіка не обрізалась */}
        <svg viewBox="0 0 40 40" className="h-full w-full -rotate-90">
          {chartData.map((slice, i) => {
            const percent = (slice.value / totalFeedback) * 100;
            const offset = 100 - cumulativePercent;
            cumulativePercent += percent;
            return (
              <circle
                key={i}
                r="15.9155"
                cx="20" // ОНОВЛЕНО: Відцентровано по новій ширині
                cy="20" // ОНОВЛЕНО: Відцентровано по новій висоті
                fill="transparent"
                stroke={slice.color}
                strokeWidth="6"
                strokeDasharray={`${percent} ${100 - percent}`}
                strokeDashoffset={offset}
                className="transition-all duration-1000 ease-out"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-extrabold text-slate-900">{totalFeedback}</span>
          <span className="mt-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Total
          </span>
        </div>
      </div>
    );
  };

  return (
    <DashboardFrame>
      <div className="p-8 max-w-6xl mx-auto pb-20">

        {isLoading && (
          <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-200 bg-white text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Завантаження даних...
          </div>
        )}

        {!isLoading && (
        <>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div>
            <h1 className="mb-2 text-xl font-bold tracking-tight text-slate-900">
              Analytics Dashboard
            </h1>
            <p className="text-sm font-medium text-slate-500">
              Bird&apos;s-eye view of your operational health.
            </p>
          </div>
          
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-3 bg-white rounded-xl border border-rose-200 px-6 py-3.5 shadow-sm text-base font-semibold text-rose-600 w-64 justify-between transition-all duration-300 hover:bg-rose-50 hover:border-rose-300 hover:shadow"
            >
              <div className="flex items-center gap-2.5">
                <Calendar className="h-5 w-5 text-rose-500" />
                <span>{filterLabel}</span>
              </div>
              <ChevronDown className={`h-5 w-5 text-rose-400 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl bg-white shadow-lg border border-slate-100 ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden">
                <div className="py-1 flex flex-col">
                  <button onClick={() => applyDatePreset(0, "Сьогодні")} className="px-6 py-3 text-sm text-left text-slate-700 hover:bg-slate-50 hover:text-orange-600 transition-colors">Сьогодні</button>
                  <button onClick={() => applyDatePreset(7, "Останні 7 днів")} className="px-6 py-3 text-sm text-left text-slate-700 hover:bg-slate-50 hover:text-orange-600 transition-colors">Останні 7 днів</button>
                  <button onClick={() => applyDatePreset(30, "Останні 30 днів")} className="px-6 py-3 text-sm text-left text-slate-700 hover:bg-slate-50 hover:text-orange-600 transition-colors">Останні 30 днів</button>
                  <div className="border-t border-slate-100 my-1"></div>
                  <button onClick={() => applyDatePreset(null, "За весь час")} className="px-6 py-3 text-sm text-left font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors">За весь час (Очистити)</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Віджети статусів квитків — one structure for all three */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-sky-400 opacity-20 blur-2xl" />
            <div className="relative z-10 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 p-3">
                <Inbox className="h-6 w-6 text-sky-600" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Open Tickets</p>
                <p className="mt-2 text-4xl font-black text-sky-500">{openCount}</p>
              </div>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-400 opacity-20 blur-2xl" />
            <div className="relative z-10 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 p-3">
                <Loader2 className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">In Progress</p>
                <p className="mt-2 text-4xl font-black text-indigo-600">{inProgressCount}</p>
              </div>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-emerald-400 opacity-20 blur-2xl" />
            <div className="relative z-10 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 p-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Closed Tickets</p>
                <p className="mt-2 text-4xl font-black text-emerald-600">{closedCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Графіки та Аналітика */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Department Breakdown Card (Donut Chart) */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
            <h3 className="mb-6 text-sm font-bold uppercase tracking-[0.22em] text-slate-500">
              Department Breakdown
            </h3>
            <div className="flex flex-col xl:flex-row gap-8 items-center flex-1">
              {/* Графік */}
              {renderDonutChart()}

              {/* Легенда */}
              <div className="flex-1 w-full flex flex-col justify-center">
                <div className="mb-6 max-h-44 space-y-3 overflow-y-auto pr-2">
                  {chartData.map(d => (
                    <div key={d.label} className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: d.color }}></div>
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                          {d.label}
                        </span>
                      </div>
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">
                        {totalFeedback ? `${((d.value / totalFeedback) * 100).toFixed(1)}%` : "0.0%"}
                      </span>
                    </div>
                  ))}
                  {chartData.length === 0 && (
                    <div className="text-zinc-400 text-sm font-medium">No feedback recorded yet.</div>
                  )}
                </div>

                {chartData.length > 0 && (
                  <div className="mt-2 flex flex-col items-center gap-1 rounded-2xl bg-orange-50 border border-orange-100 p-4 text-center">
                    <span className="whitespace-normal text-center w-full text-[10px] font-black uppercase tracking-widest text-orange-400">Most Feedback By</span>
                    <span className="whitespace-normal text-center w-full text-xl font-black uppercase text-orange-600">{topDept}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sentiment Breakdown Card */}
          <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
            <h3 className="mb-8 text-sm font-bold uppercase tracking-[0.22em] text-slate-500">
              Sentiment Breakdown
            </h3>

            <div className="flex w-full flex-col justify-center flex-1">
              <div className="flex w-full items-center justify-between mb-8">
                {/* Positive Side */}
                <div className="flex flex-col gap-2">
                  <span className="w-fit rounded-md bg-emerald-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-600">Positive</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-6xl font-black text-emerald-600 tracking-tighter">{positiveCount}</span>
                    <span className="text-sm font-bold text-emerald-500">{posPercent.toFixed(1)}%</span>
                  </div>
                </div>

                {/* Negative Side */}
                <div className="flex flex-col items-end gap-2">
                  <span className="w-fit rounded-md bg-rose-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-rose-600">Negative</span>
                  <div className="flex items-baseline gap-2 justify-end">
                    <span className="text-sm font-bold text-rose-500">{negPercent.toFixed(1)}%</span>
                    <span className="text-6xl font-black text-rose-600 tracking-tighter">{negativeCount}</span>
                  </div>
                </div>
              </div>

              {/* Elegant Progress Bar */}
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                {totalSentiment > 0 ? (
                  <>
                    <div style={{ width: `${posPercent}%` }} className="bg-emerald-500 h-full transition-all duration-1000"></div>
                    <div style={{ width: `${negPercent}%` }} className="bg-rose-500 h-full transition-all duration-1000"></div>
                  </>
                ) : (
                  <div className="w-full h-full bg-slate-200"></div>
                )}
              </div>
            </div>
          </div>

        </div>
        </>
        )}

      </div>
    </DashboardFrame>
  );
}
