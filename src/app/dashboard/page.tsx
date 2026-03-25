"use client";

import Link from "next/link";
import { ArrowRight, LayoutDashboard, MessageSquare } from "lucide-react";
import { DashboardFrame } from "@/components/dashboard-frame";

export default function DashboardPage() {
  return (
    <DashboardFrame title="Панель керування" subtitle="Статистика та дії">
      <div className="relative min-h-[calc(100vh-5rem)]">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <h1 className="text-xl font-semibold tracking-tight text-slate-800 sm:text-2xl">
            Привіт! Твоя думка змінює InsightHub.
          </h1>
          <p className="mt-1 leading-relaxed text-slate-600">
            Обери дію нижче або переглянь статистику.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <Link
              href="/submit"
              className="block rounded-2xl border border-white/80 bg-white/40 p-6 shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-orange-500 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-2"
            >
              <MessageSquare className="h-8 w-8 text-[#ea580c]" />
              <span className="mt-4 block text-lg font-bold text-slate-800">Надіслати фідбек</span>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Поділитися ідеєю, скаргою або пропозицією з командою.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#ea580c]">
                Відкрити <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link
              href="/board"
              className="block rounded-2xl border border-white/80 bg-white/40 p-6 shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-orange-500 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-2"
            >
              <LayoutDashboard className="h-8 w-8 text-[#ea580c]" />
              <span className="mt-4 block text-lg font-bold text-slate-800">Статус задач</span>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Переглянути Transparency Board та відкриті дії.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#ea580c]">
                Переглянути <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 rounded-2xl border border-white/80 bg-white/40 py-4 px-6 shadow-lg backdrop-blur-md">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Твоїх звернень
              </span>
              <p className="mt-0.5 text-2xl font-bold text-slate-800">12</p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Загалом вирішено
              </span>
              <p className="mt-0.5 text-2xl font-bold text-slate-800">124</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardFrame>
  );
}
