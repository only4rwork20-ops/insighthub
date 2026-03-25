"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Frown,
  Meh,
  Smile,
  Inbox,
  BarChart3,
  MessageSquare,
  Building2,
  TrendingUp,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { DashboardFrame } from "@/components/dashboard-frame";
import { supabase } from "@/lib/supabase";

type FeedbackRow = {
  status: "new" | "in_progress" | "closed";
  ai_sentiment: string | null;
  ai_department: string | null;
};

type WellnessLevel = "critical" | "stable" | "healthy";

const wellnessConfig: Record<
  WellnessLevel,
  { label: string; accent: string; Icon: typeof Frown }
> = {
  critical: { label: "Палає дедлайн і не тільки... 🔥",       accent: "text-red-500",     Icon: Frown },
  stable:   { label: "Стабільно, але піца не завадить 🍕",    accent: "text-amber-500",   Icon: Meh   },
  healthy:  { label: "Повний дзен та продуктивність 🧘‍♂️", accent: "text-emerald-500", Icon: Smile },
};

function getWellnessLevel(ratio: number): WellnessLevel {
  if (ratio > 0.7) return "healthy";
  if (ratio >= 0.4) return "stable";
  return "critical";
}

function getTopDepartment(rows: FeedbackRow[]): string {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    if (row.ai_department) {
      counts[row.ai_department] = (counts[row.ai_department] ?? 0) + 1;
    }
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : "—";
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.4, ease: "easeOut" },
  }),
};

export default function ManagementPage() {
  const [rows, setRows] = useState<FeedbackRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const { data, error } = await supabase
          .from("feedbacks")
          .select("status, ai_sentiment, ai_department");
        if (error) throw error;
        setRows(
          (data ?? []).map((r) => ({
            status:
              r.status === "in_progress" || r.status === "closed" ? r.status : "new",
            ai_sentiment: r.ai_sentiment ?? null,
            ai_department: r.ai_department ?? null,
          })),
        );
      } catch (err) {
        console.error(err);
        setErrorMessage("Не вдалося завантажити дані. Перевірте з'єднання.");
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, []);

  const total = rows.length;
  const isEmpty = total === 0;
  const closed = rows.filter((r) => r.status === "closed").length;
  const resolvedRate = total > 0 ? Math.round((closed / total) * 100) : 0;
  const topDept = getTopDepartment(rows);

  const positiveCount = rows.filter(
    (r) => String(r.ai_sentiment ?? "").toLowerCase() === "positive",
  ).length;
  const negativeCount = rows.filter(
    (r) => String(r.ai_sentiment ?? "").toLowerCase() === "negative",
  ).length;
  const sentimentBase = positiveCount + negativeCount;
  const sentimentRatio = sentimentBase > 0 ? positiveCount / sentimentBase : 0.5;
  const wellnessLevel = getWellnessLevel(sentimentRatio);
  const { label: wellnessLabel, accent: wellnessAccent, Icon: WellnessIcon } =
    wellnessConfig[wellnessLevel];
  const wellnessIndex = Math.round(sentimentRatio * 100);

  // Empty-state overrides
  const displayWellnessLabel = isEmpty ? "Чекаємо на перші фідбеки 🚀" : wellnessLabel;
  const displayWellnessAccent = isEmpty ? "text-slate-400" : wellnessAccent;
  const displayWellnessIndex = isEmpty ? "—" : `${wellnessIndex}%`;

  const stats = [
    {
      label: "Всього звернень",
      value: total,
      sub: `${resolvedRate}% вирішено`,
      Icon: MessageSquare,
      iconColor: "text-purple-500",
      valueColor: "text-slate-900",
      iconBg: "bg-purple-50",
      cardBg: "bg-white",
      border: "border-purple-200",
    },
    {
      label: "Найактивніший відділ",
      value: topDept,
      sub: "Найбільше запитів",
      Icon: Building2,
      iconColor: "text-lime-600",
      valueColor: "text-slate-900",
      iconBg: "bg-lime-50",
      cardBg: "bg-white",
      border: "border-lime-200",
    },
    {
      label: "Wellness Index",
      value: displayWellnessIndex,
      sub: isEmpty ? "Немає даних" : "Частка позитивних",
      Icon: TrendingUp,
      iconColor: isEmpty ? "text-slate-400" : wellnessAccent,
      valueColor: isEmpty ? "text-slate-400" : wellnessAccent,
      iconBg: "bg-orange-50",
      cardBg: "bg-white",
      border: "border-orange-200",
    },
  ];

  const actions = [
    {
      label: "Відкрити Inbox",
      sub: "Нові та необроблені звернення",
      href: "/inbox",
      Icon: Inbox,
      accent: "from-orange-500 to-orange-600",
      shadow: "shadow-orange-200",
    },
    {
      label: "Детальна Аналітика",
      sub: "Графіки, тренди, департаменти",
      href: "/analytics",
      Icon: BarChart3,
      accent: "from-violet-500 to-violet-600",
      shadow: "shadow-violet-200",
    },
  ];

  return (
    <DashboardFrame>
      <div className="mx-auto max-w-5xl px-6 py-10 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Загальний стан команди та пульс організації — в реальному часі.
          </p>
        </motion.div>

        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="flex min-h-[340px] items-center justify-center rounded-3xl border border-slate-200 bg-white text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Завантаження даних...
          </div>
        ) : (
          <div className="space-y-6">
            {/* Team Wellness */}
            <motion.div
              custom={0}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="flex items-center gap-6 rounded-3xl border border-orange-200 bg-white p-8 shadow-lg transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-xl"
            >
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-50">
                <WellnessIcon className={`h-10 w-10 ${displayWellnessAccent}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                  Командний Wellness
                </p>
                <h2 className={`mt-1 text-2xl font-black tracking-tight ${displayWellnessAccent}`}>
                  {displayWellnessLabel}
                </h2>
              </div>
              <div className="ml-auto shrink-0 text-right">
                <span className={`text-5xl font-black ${displayWellnessAccent}`}>{displayWellnessIndex}</span>
                <p className="mt-1 text-xs font-semibold text-slate-400">Wellness Index</p>
              </div>
            </motion.div>

            {/* Stat Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  custom={i + 1}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className={`rounded-2xl border ${stat.border} ${stat.cardBg} p-6 shadow-sm backdrop-blur-sm transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                      {stat.label}
                    </p>
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.iconBg}`}>
                      <stat.Icon className={`h-4 w-4 ${stat.iconColor}`} />
                    </div>
                  </div>
                  <p className={`text-4xl font-black tracking-tight ${stat.valueColor}`}>
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold text-slate-500">{stat.sub}</p>
                </motion.div>
              ))}
            </div>

            {/* Action Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              {actions.map((action, i) => (
                <motion.div
                  key={action.href}
                  custom={i + 4}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                >
                  <Link
                    href={action.href}
                    className={`group flex items-center justify-between rounded-2xl bg-gradient-to-br ${action.accent} p-6 shadow-lg ${action.shadow} transition-all duration-200 hover:scale-[1.02] hover:shadow-xl`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                        <action.Icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-white">{action.label}</p>
                        <p className="mt-0.5 text-sm font-medium text-white/75">{action.sub}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-white/70 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* SEO Guide Block */}
            <div className="mt-8 group relative flex flex-col gap-6 overflow-hidden rounded-3xl border border-white/80 bg-white/50 p-8 shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-2xl hover:border-orange-200">
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Як працює Dashboard InsightHub</h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Цей дашборд — ваш головний пульт управління корпоративною культурою. Він у реальному часі збирає анонімні сигнали від команди, обробляє їх за допомогою AI та перетворює на чіткі метрики. Тут ви бачите загальну картину: скільки запитів надійшло, який відділ потребує найбільшої уваги, та куди рухається загальний настрій компанії.
                </p>
              </div>

              <div className="flex flex-col gap-4 border-t border-slate-200/60 pt-6">
                <h4 className="text-md font-bold text-slate-800">Як розраховується Wellness Index?</h4>
                <p className="text-sm leading-relaxed text-slate-600 mb-2">
                  Штучний інтелект аналізує тональність, емоційне забарвлення та контекст кожного звернення, формуючи загальний відсоток &quot;здоров&apos;я&quot; команди:
                </p>
                <ul className="flex flex-col gap-3 text-sm text-slate-700">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-sm"></span>
                    <span><strong>70–100% (Повний дзен):</strong> Команда задоволена, процеси працюють гармонійно. Високий рівень лояльності.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-amber-400 shadow-sm"></span>
                    <span><strong>40–69% (Є напруга):</strong> З&apos;являються системні скарги. Варто звернути увагу на &quot;найактивніший відділ&quot;, щоб попередити проблеми.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-rose-500 shadow-sm"></span>
                    <span><strong>0–39% (Критичний стан):</strong> Високий ризик вигорання або конфліктів. Необхідне швидке втручання та перегляд процесів.</span>
                  </li>
                </ul>
              </div>

              <div className="border-t border-slate-200/60 pt-6">
                <h4 className="text-md font-bold text-slate-800 mb-2">Від даних до рішень</h4>
                <p className="text-sm leading-relaxed text-slate-600">
                  InsightHub не просто показує цифри. Використовуйте цей дашборд як стартову точку. Помітили падіння індексу? Натискайте <strong>«Відкрити Inbox»</strong> — там AI вже відсортував найважливіші тікети та підготував для вас конкретні тактичні кроки для вирішення кожної ситуації.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardFrame>
  );
}
