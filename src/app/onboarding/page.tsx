"use client";

import { useRouter } from "next/navigation";
import { DashboardFrame } from "@/components/dashboard-frame";
import { useRole } from "@/components/role-context";
import { Users, Briefcase, ArrowRight } from "lucide-react";

export default function OnboardingPage() {
  const { setRole } = useRole();
  const router = useRouter();

  const handleSelect = (role: "employee" | "management") => {
    setRole(role);
    router.push(role === "management" ? "/management" : "/submit");
  };

  return (
    <DashboardFrame>
      <div className="flex min-h-screen items-center justify-center px-6 py-16">
        <div className="w-full max-w-3xl">
          <div className="mb-12 text-center">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ea580c] text-2xl font-black text-white shadow-lg">
              IH
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
              Хто ви в команді?
            </h1>
            <p className="mx-auto mt-3 max-w-md text-base font-medium leading-relaxed text-slate-500">
              Оберіть свою роль, щоб отримати персоналізований досвід InsightHub.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Employee card */}
            <button
              type="button"
              onClick={() => handleSelect("employee")}
              className="group relative flex flex-col items-start gap-6 overflow-hidden rounded-3xl border border-white/80 bg-white/50 p-8 shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:border-orange-300 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-2 text-left"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 transition-colors duration-300 group-hover:bg-orange-200">
                <Users className="h-7 w-7 text-[#ea580c]" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-black tracking-tight text-slate-900">
                  Співробітник
                </h2>
                <p className="mt-2 text-sm font-medium leading-relaxed text-slate-500">
                  Надсилайте фідбек анонімно, відстежуйте статус своїх звернень на Transparency Board.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ea580c] transition-gap duration-200 group-hover:gap-2.5">
                Увійти як співробітник <ArrowRight className="h-4 w-4" />
              </span>
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-orange-100 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-60" />
            </button>

            {/* Management card */}
            <button
              type="button"
              onClick={() => handleSelect("management")}
              className="group relative flex flex-col items-start gap-6 overflow-hidden rounded-3xl border border-white/80 bg-white/50 p-8 shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:border-slate-300 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 text-left"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 transition-colors duration-300 group-hover:bg-slate-200">
                <Briefcase className="h-7 w-7 text-slate-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-black tracking-tight text-slate-900">
                  Менеджмент
                </h2>
                <p className="mt-2 text-sm font-medium leading-relaxed text-slate-500">
                  Переглядайте Inbox, аналізуйте тренди, приймайте рішення на основі даних.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 transition-gap duration-200 group-hover:gap-2.5">
                Увійти як менеджер <ArrowRight className="h-4 w-4" />
              </span>
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-slate-200 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-60" />
            </button>
          </div>

          {/* SEO Info Section */}
          <div className="mt-20 w-full">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
                Більше, ніж просто опитування — це екосистема довіри
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-600">
                InsightHub перетворює анонімний фідбек співробітників на структуровані дані. Кожне звернення
                аналізується AI, отримує пріоритет і потрапляє до відповідального відділу — без ланцюжків
                листів і загублених ідей. Команда бачить прогрес, менеджмент — реальну картину.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/80 bg-white/40 p-6 shadow-sm backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100">
                  <span className="text-lg">🔒</span>
                </div>
                <h3 className="text-sm font-black tracking-tight text-slate-900">Анонімність 100%</h3>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-600">
                  Жодних прив&apos;язок до особи. Фідбек залишається захищеним, а довіра команди — збереженою.
                </p>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/40 p-6 shadow-sm backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
                  <span className="text-lg">🤖</span>
                </div>
                <h3 className="text-sm font-black tracking-tight text-slate-900">AI-аналітика</h3>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-600">
                  Кожне звернення автоматично класифікується за тональністю, пріоритетом і департаментом.
                </p>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/40 p-6 shadow-sm backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100">
                  <span className="text-lg">📋</span>
                </div>
                <h3 className="text-sm font-black tracking-tight text-slate-900">Прозорість</h3>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-600">
                  Transparency Board показує команді статуси звернень у реальному часі — без зайвих деталей.
                </p>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/40 p-6 shadow-sm backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
                  <span className="text-lg">📊</span>
                </div>
                <h3 className="text-sm font-black tracking-tight text-slate-900">Data-driven рішення</h3>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-600">
                  Менеджмент отримує аналітику по відділах, динаміку настрою та конкретні кроки для дій.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: How It Works */}
          <div className="mt-24 w-full">
            <div className="mb-12 text-center">
              <p className="mb-2 text-xs font-black uppercase tracking-[0.25em] text-[#ea580c]">Процес</p>
              <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
                Від голосу — до реальної дії
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600">
                Три кроки, які перетворюють думки команди на конкретні зміни в компанії.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {/* Step 1 */}
              <div className="relative rounded-3xl border border-white/80 bg-white/40 p-8 shadow-sm backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
                <div className="mb-5 flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ea580c] text-sm font-black text-white shadow-md shadow-orange-500/30">
                    1
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-orange-200 to-transparent" />
                </div>
                <h3 className="text-lg font-black tracking-tight text-slate-900">Висловлюєтесь</h3>
                <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600">
                  Надсилаєте фідбек анонімно за лічені секунди — через зручну форму без реєстрації та без
                  прив&apos;язки до особи. Ніхто не дізнається, хто написав. Гарантія конфіденційності 100%.
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#ea580c]">
                  🔒 Повна анонімність
                </div>
              </div>

              {/* Step 2 */}
              <div className="relative rounded-3xl border border-white/80 bg-white/40 p-8 shadow-sm backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
                <div className="mb-5 flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-black text-white shadow-md shadow-indigo-500/30">
                    2
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-indigo-200 to-transparent" />
                </div>
                <h3 className="text-lg font-black tracking-tight text-slate-900">AI-обробка</h3>
                <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600">
                  Система миттєво аналізує тональність звернення, визначає пріоритет (P1–P3) і
                  автоматично направляє його до відповідного відділу — HR, IT, Operations або Management.
                  Без ручного сортування, без втрат.
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
                  🤖 Автоматична категоризація
                </div>
              </div>

              {/* Step 3 */}
              <div className="relative rounded-3xl border border-white/80 bg-white/40 p-8 shadow-sm backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-lg">
                <div className="mb-5 flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white shadow-md shadow-emerald-500/30">
                    3
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-emerald-200 to-transparent" />
                </div>
                <h3 className="text-lg font-black tracking-tight text-slate-900">Прозоре рішення</h3>
                <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600">
                  Менеджмент обробляє звернення в Inbox та переводить їх у статуси. Transparency Board
                  показує команді прогрес у реальному часі — кожен бачить, що його голос почули і
                  вжили заходів.
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  📋 Зворотний зв&apos;язок замкнутий
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Mission Block */}
          <div className="mt-24 w-full pb-24">
            <div className="rounded-3xl border border-white/80 bg-white/40 p-10 shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-2xl md:p-14">
              <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                {/* Left: main copy */}
                <div>
                  <p className="mb-3 text-xs font-black uppercase tracking-[0.25em] text-[#ea580c]">Місія</p>
                  <h2 className="text-2xl font-black leading-snug tracking-tight text-slate-900 md:text-3xl">
                    InsightHub — це міст між офісом та керівництвом
                  </h2>
                  <p className="mt-6 text-base font-medium leading-relaxed text-slate-600">
                    У більшості компаній фідбек губиться. Анонімні опитування відправляються раз на рік і
                    ігноруються. Скарги потрапляють у довгі ланцюжки листів і зникають без відповіді.
                    Цінні ідеї тонуть у хаосі Slack-каналів. Все це формує одну небезпечну культуру —
                    коли люди перестають говорити, бо знають: ніхто не чує.
                  </p>
                  <p className="mt-4 text-base font-medium leading-relaxed text-slate-600">
                    InsightHub зламує цей патерн. Кожне звернення потрапляє в єдину структуровану систему,
                    де AI відразу визначає його суть, важливість і відповідального. Менеджмент бачить
                    реальну картину здоров&apos;я команди — не раз на рік, а щодня.
                  </p>
                </div>

                {/* Right: stakeholder benefits */}
                <div className="flex flex-col gap-5">
                  <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-5 transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-md">
                    <h3 className="text-sm font-black text-slate-900">👥 Для співробітників</h3>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600">
                      Безпечний голос без страху наслідків. Впевненість, що кожне звернення буде
                      розглянуто і отримає публічний статус на Transparency Board.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-md">
                    <h3 className="text-sm font-black text-slate-900">🏢 Для HR</h3>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600">
                      Автоматична класифікація за департаментами, аналітика настрою команди і
                      ранні сигнали вигорання — без ручного збору даних і суб&apos;єктивних оцінок.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-md">
                    <h3 className="text-sm font-black text-slate-900">📈 Для керівництва</h3>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600">
                      Data-driven рішення замість здогадок. Wellness Index, розбивка по відділах і
                      конкретні AI-рекомендовані кроки — все в одному дашборді.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardFrame>
  );
}
