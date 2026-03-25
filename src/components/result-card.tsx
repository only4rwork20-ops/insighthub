import type { AnalysisResult } from "@/app/actions/analyze";

const categoryStyles: Record<
  AnalysisResult["category"],
  { label: string; className: string }
> = {
  HR: {
    label: "HR",
    className:
      "bg-pink-500/15 text-pink-700 ring-1 ring-pink-500/40",
  },
  Sales: {
    label: "Sales",
    className:
      "bg-indigo-500/15 text-indigo-700 ring-1 ring-indigo-500/40",
  },
  IT: {
    label: "IT",
    className:
      "bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/40",
  },
  Operations: {
    label: "Operations",
    className:
      "bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/40",
  },
  Finance: {
    label: "Finance",
    className:
      "bg-teal-500/15 text-teal-700 ring-1 ring-teal-500/40",
  },
  Legal: {
    label: "Legal",
    className:
      "bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/40",
  },
  "Office Management": {
    label: "Office",
    className:
      "bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/40",
  },
};

const defaultCategoryStyle = {
  label: "Other",
  className: "bg-slate-500/15 text-slate-700 ring-1 ring-slate-500/40",
};

const sentimentLabel: Record<AnalysisResult["sentiment"], string> = {
  Positive: "Positive",
  Neutral: "Neutral",
  Negative: "Negative",
};

export function ResultCard({ result }: { result: AnalysisResult }) {
  const cat = categoryStyles[result.category] ?? defaultCategoryStyle;

  return (
    <section className="mt-6 space-y-4">
      <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${cat.className}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {cat.label}
              </span>

              <span className="h-1 w-1 rounded-full bg-slate-300" />

              <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/10 px-2 py-0.5 text-[11px] uppercase tracking-wide text-slate-700">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                P{result.priority}
              </span>

              <span className="h-1 w-1 rounded-full bg-slate-300" />

              <span>{sentimentLabel[result.sentiment]} sentiment</span>
            </div>

            <h3 className="text-base font-semibold tracking-tight text-slate-900">
              Insight summary
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">
              {result.summary}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 text-right text-xs text-slate-600">
            <span className="font-medium text-slate-900">Priority</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 5 }).map((_, index) => {
                  const level = index + 1;
                  const active = level <= result.priority;
                  return (
                    <span
                      key={level}
                      className={[
                        "h-1.5 w-3 rounded-full transition",
                        active
                          ? "bg-orange-500 shadow-sm"
                          : "bg-slate-300",
                      ].join(" ")}
                    />
                  );
                })}
              </div>
              <span className="tabular-nums text-[11px] text-slate-600">
                {result.priority}/5
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-5 rounded-2xl border border-dashed border-orange-300 bg-orange-50 px-4 py-3 text-sm text-slate-900">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-600">
            Recommended next step
          </p>
          <p className="mt-1 text-sm text-slate-900">{result.actionItem}</p>
        </div>
      </div>
    </section>
  );
}

