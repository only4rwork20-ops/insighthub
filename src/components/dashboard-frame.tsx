"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  Send,
  LayoutDashboard,
  Inbox,
  BarChart3,
  Sparkles,
  Gauge,
  LogOut,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useRole } from "@/components/role-context";
import { supabase } from "@/lib/supabase";
import type { Session } from "@supabase/supabase-js";

export function DashboardFrame({
  title,
  subtitle,
  children,
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { role } = useRole();
  const pathname = usePathname() ?? "";
  const [mounted, setMounted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [boardUnreadCount, setBoardUnreadCount] = useState(0);
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const protectedRoutes = ["/inbox", "/analytics", "/dashboard", "/management"];
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  const landingNav = [
    { name: "Головна", href: "/", icon: Home },
    { name: "Про InsightHub", href: "/#about", icon: Sparkles },
  ];

  const onboardingNav = [{ name: "Головна", href: "/", icon: Home }];

  const allNav = [
    { name: "Головна", href: "/", icon: Home, roles: ["employee", "management"] as const },
    { name: "Надіслати фідбек", href: "/submit", icon: Send, roles: ["employee"] as const },
    { name: "Dashboard", href: "/management", icon: Gauge, roles: ["management"] as const },
    { name: "Inbox", href: "/inbox", icon: Inbox, roles: ["management"] as const },
    { name: "Transparency Board", href: "/board", icon: LayoutDashboard, roles: ["employee"] as const },
    { name: "Аналітика", href: "/analytics", icon: BarChart3, roles: ["management"] as const },
  ];

  const appNav = allNav.filter((item) => (item.roles as readonly string[]).includes(role));
  const navItems =
    pathname === "/" ? landingNav : pathname === "/onboarding" ? onboardingNav : appNav;
  const showBackToHome = pathname !== "/" && pathname !== "/onboarding";

  // Single source of truth — reads DB + localStorage on every call
  const fetchCounts = useCallback(async () => {
    // Management: status='new' AND (is_read = false OR is_read IS NULL)
    const { count: inboxCount } = await supabase
      .from("feedbacks")
      .select("id", { count: "exact", head: true })
      .eq("status", "new")
      .or("is_read.eq.false,is_read.is.null");

    // Employee: weighted total (in_progress = 1 pt, closed = 2 pts) minus seen weight
    const { data: boardData } = await supabase
      .from("feedbacks")
      .select("status")
      .neq("status", "new");

    const weightedTotal = boardData?.reduce((acc, item) => {
      return acc + (item.status === "closed" ? 2 : 1);
    }, 0) ?? 0;

    const seenWeight = parseInt(localStorage.getItem("seenBoardWeight") || "0", 10);
    const newBoardCount = Math.max(0, weightedTotal - seenWeight);

    setUnreadCount(inboxCount ?? 0);
    setBoardUnreadCount(newBoardCount);
  }, []);

  // Mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Global auth guard
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Realtime subscription + custom event listeners
  useEffect(() => {
    void fetchCounts();

    const channel = supabase
      .channel("sidebar-badge-counts")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "feedbacks" },
        () => { void fetchCounts(); },
      )
      .subscribe();

    window.addEventListener("insights_updated", fetchCounts);
    window.addEventListener("force_badge_update", fetchCounts);

    return () => {
      void supabase.removeChannel(channel);
      window.removeEventListener("insights_updated", fetchCounts);
      window.removeEventListener("force_badge_update", fetchCounts);
    };
  }, [fetchCounts]);

  // MASTER SYNC: pathname is the single authority for clearing badges
  useEffect(() => {
    if (pathname === "/board") {
      // Instantly zero the visual badge
      setBoardUnreadCount(0);
      // Compute and stamp the current weighted total as "seen"
      void supabase
        .from("feedbacks")
        .select("status")
        .neq("status", "new")
        .then(({ data }) => {
          const weight = data?.reduce((acc, item) => {
            return acc + (item.status === "closed" ? 2 : 1);
          }, 0) ?? 0;
          localStorage.setItem("seenBoardWeight", weight.toString());
          window.dispatchEvent(new Event("force_badge_update"));
        });
    }
    if (pathname === "/inbox") {
      setUnreadCount(0);
    }
  }, [pathname]);

  if (!mounted) {
    return <div className="min-h-screen" />;
  }

  // Protected route — still resolving session
  if (isProtectedRoute && isAuthLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  // Protected route — no session → show login card, NO sidebar
  if (isProtectedRoute && !session) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl text-center backdrop-blur-sm">
          <div className="mb-6 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 shadow-inner">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>
          <h2 className="mb-2 text-2xl font-bold text-slate-900">Вхід для менеджерів</h2>
          <p className="mb-8 text-sm text-slate-600">
            Авторизуйтесь через свій робочий Google акаунт, щоб отримати доступ до аналітики та управління фідбеком.
          </p>
          <button
            onClick={() =>
              supabase.auth.signInWithOAuth({
                provider: "google",
                options: { redirectTo: window.location.href },
              })
            }
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 hover:shadow-sm active:scale-[0.98]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              <path d="M1 1h22v22H1z" fill="none" />
            </svg>
            Увійти через Google
          </button>
        </div>
      </div>
    );
  }

  const displayInboxCount = pathname.includes("/inbox") ? 0 : unreadCount;
  const displayBoardCount = pathname.includes("/board") ? 0 : boardUnreadCount;

  return (
    <div className="flex min-h-screen text-slate-900 bg-transparent">
      <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200 bg-white/80 px-4 py-6 text-sm backdrop-blur-md md:flex sticky top-0 h-screen">
        <div className="mb-6 flex items-center gap-3 px-2 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ea580c] text-sm font-black text-white shadow-lg">
            IH
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xl font-black tracking-tight text-slate-900">
              InsightHub
            </div>
            <div className="truncate text-[13px] font-medium text-slate-500">
              Операційна панель фідбеку
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col space-y-2 text-[14px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const isBoard = item.href === "/board";
            const showBoardBadge = isBoard && role === "employee" && displayBoardCount > 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-1.5 whitespace-nowrap transition-colors duration-200 ${
                  isActive
                    ? "bg-slate-100 text-slate-900 font-bold shadow-sm"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="whitespace-nowrap overflow-visible">{item.name}</span>
                {item.href === "/inbox" && displayInboxCount > 0 && (
                  <span className="bg-[#ea580c] text-white px-2 py-0.5 rounded-full text-xs font-bold ml-auto">
                    {displayInboxCount}
                  </span>
                )}
                {showBoardBadge && (
                  <span className="bg-[#ea580c] text-white px-2 py-0.5 rounded-full text-xs font-bold ml-auto">
                    {displayBoardCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {showBackToHome && (
          <div className="border-t border-slate-200 pt-4 flex flex-col gap-1">
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.href = "/";
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition-all hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-5 w-5" />
              Вийти з системи
            </button>
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-3 py-1.5 text-[14px] font-medium text-slate-500 transition-colors duration-200 hover:bg-slate-50 hover:text-slate-900"
            >
              <Home className="h-5 w-5 shrink-0" />
              <span>Повернутися на головну</span>
            </Link>
          </div>
        )}
      </aside>

      <main className="flex-1 bg-transparent">
        <div className="min-h-screen bg-transparent px-6 pt-6 pb-8">
          {(title || subtitle) && (
            <header className="mb-6 flex flex-col items-start">
              {title && <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>}
              {subtitle && <p className="mt-1 text-sm font-medium leading-relaxed text-slate-600">{subtitle}</p>}
            </header>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
