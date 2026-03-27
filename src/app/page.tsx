"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardFrame } from "@/components/dashboard-frame";
import {
  Sparkles,
  ShieldCheck,
  ArrowRight,
  MessageSquare,
  LayoutDashboard,
  Users,
  Briefcase,
  UserCog,
  Building2,
  Brain,
  Zap,
  Shield,
  FileBarChart,
  History,
  ChevronDown,
} from "lucide-react";

const forWhom = [
  { title: "HR-команди", body: "Патерни настроїв, залученості та ризики вигорання в одному місці. Структурований фідбек за департаментами та пріоритетами.", icon: Users, iconBg: "text-violet-600 bg-violet-100" },
  { title: "Керівництво", body: "Executive-зріз: де болить компанія, що в роботі, що закрито. Швидкий огляд без копання в листах.", icon: Briefcase, iconBg: "text-amber-600 bg-amber-100" },
  { title: "Менеджери", body: "Черга задач з пріоритетами та тактичні кроки для команди. Inbox і статуси в один клік.", icon: UserCog, iconBg: "text-sky-600 bg-sky-100" },
  { title: "Операційні команди", body: "Прозора історія звернень та рішень. Transparency Board показує, хто над чим працює.", icon: Building2, iconBg: "text-emerald-600 bg-emerald-100" },
];

const howItWorks = [
  { step: "1", title: "Голос команди", description: "Співробітники надсилають фідбек анонімно або від імені через один канал. Жодних розсипаних листів чи чатів — усі звернення потрапляють в єдиний потік і не губляться.", icon: MessageSquare },
  { step: "2", title: "AI-аналітика", description: "Система автоматично категоризує звернення за департаментами (HR, IT, Operations тощо), оцінює тональність та пріоритет і формулює конкретні тактичні кроки для менеджменту.", icon: Sparkles },
  { step: "3", title: "Реальні зміни", description: "Менеджмент працює в Inbox: приймає, переводить у «In Progress» або закриває. Transparency Board показує команді статуси без розкриття деталей. Кожен голос має наслідок.", icon: ShieldCheck },
];

const capabilities = [
  { label: "AI-тріаж", icon: Brain, iconBg: "text-orange-600 bg-orange-100" },
  { label: "Автоматичні плани дій", icon: Zap, iconBg: "text-blue-600 bg-blue-100" },
  { label: "Анонімність 100%", icon: Shield, iconBg: "text-emerald-600 bg-emerald-100" },
  { label: "Executive звіти", icon: FileBarChart, iconBg: "text-indigo-600 bg-indigo-100" },
  { label: "Єдина панель", icon: LayoutDashboard, iconBg: "text-slate-600 bg-slate-100" },
  { label: "Прозора історія", icon: History, iconBg: "text-rose-600 bg-rose-100" },
  { label: "Локальна підтримка", icon: MessageSquare, iconBg: "text-amber-600 bg-amber-100" },
  { label: "Transparency Board", icon: LayoutDashboard, iconBg: "text-orange-600 bg-orange-100" },
];

const faqItems = [
  { question: "Чи справді фідбек анонімний?", answer: "Так. InsightHub не зберігає імен, email чи ідентифікаторів співробітників. Кожне звернення відображається менеджменту як узагальнений інсайт без можливості ідентифікації автора." },
  { question: "Хто бачить звернення співробітників?", answer: "Доступ до панелі мають лише визначені менеджери та власники процесів. Співробітники бачать лише статуси на публічній дошці, без деталей, які можуть розкрити особу." },
  { question: "Як працює логіка ШІ?", answer: "Модель класифікує звернення за департаментами, визначає тон повідомлення (sentiment), пріоритезує проблеми та автоматично формує чіткий план дій для відповідального відділу." },
  { question: "Які мови підтримує InsightHub?", answer: "Система коректно обробляє багатомовні повідомлення, але всі підсумки та тактичні кроки стандартизовано формуються українською для єдності управлінської мови." },
  { question: "Наскільки швидко ми побачимо перші результати?", answer: "Перші структуровані інсайти зʼявляються одразу після запуску. Зазвичай за 2–4 тижні компанії вже бачать закономірності у фідбеку та можуть змінювати політики й процеси." },
  { question: "Що таке Transparency Board?", answer: "Transparency Board — це публічна дошка статусів, де команда бачить, що вже отримано, над чим працюють і що виконано. Вона формує культуру прозорості замість «чорної скриньки»." },
  { question: "Що потрібно для старту?", answer: "Достатньо визначити відповідальних менеджерів, канал збору текстів і запустити перший пілот. Усе інше — категоризація, пріоритезація та тактичні кроки — бере на себе InsightHub." },
];

function HomeContent() {
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  return (
    <div className="relative min-h-[calc(100vh-5rem)]">
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-24">
        {/* Hero */}
        <section className="text-center overflow-visible">
          <div className="mb-12 flex items-center justify-center gap-6 overflow-visible">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[1.5rem] bg-[#ea580c] text-3xl font-black text-white shadow-xl shadow-orange-500/30">
              IH
            </div>
            <div className="flex items-center overflow-visible">
              <h1 className="insight-logo-text text-6xl md:text-7xl font-black tracking-tighter">
                InsightHub
              </h1>
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-3xl flex flex-col gap-5 text-center">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
              Місце, де фідбек стає дією.
            </h2>
            <p className="mx-auto max-w-2xl text-lg md:text-xl leading-relaxed text-slate-600 font-medium">
              Збирайте думки команди, структуруйте запити за департаментами та впроваджуйте зміни, на які справді чекають люди.{" "}
              <span className="block mt-2 text-slate-500 font-semibold italic">
                Порядок у комунікації — порядок у справах.
              </span>
            </p>
          </div>
          <div className="mt-10 flex justify-center">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-8 py-4 text-lg font-bold text-white shadow-lg shadow-orange-500/25 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-orange-500/30 focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-2 active:scale-[0.98]"
            >
              Припинити гадати на кавовій гущі 🔮
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </section>

        {/* Для кого */}
        <section className="mt-24">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Для кого InsightHub</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {forWhom.map((item) => (
              <div key={item.title} className="rounded-3xl border border-white/80 bg-white/40 p-8 shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-2xl">
                <span className={`inline-flex rounded-2xl p-3 ${item.iconBg}`}><item.icon className="h-6 w-6" /></span>
                <h3 className="mt-6 text-lg font-bold text-slate-800">{item.title}</h3>
                <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Історія / Ідея */}
        <section id="about" className="mt-24">
          <div className="rounded-3xl border border-white/80 bg-white/40 p-8 shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-2xl md:p-12">
            <h2 className="mb-8 text-3xl font-bold tracking-tight text-slate-900">Ідея, що стоїть за InsightHub</h2>
            <div className="border-l-4 border-orange-500 pl-6">
              <span className="mb-3 block font-bold text-slate-900">Проблема «цифрової тиші» та ігнорованого досвіду</span>
              <p className="mb-6 text-sm leading-relaxed text-slate-600">
                У більшості компаній існує один і той самий патерн: HR надсилає щорічне анонімне опитування,
                отримує пачку відповідей, формує звіт — і нічого не змінюється. Люди це відчувають. Після
                двох-трьох циклів вони перестають заповнювати форми, перестають скаржитись офіційно і починають
                говорити в курилці або у Telegram-каналах. Компанія втрачає найцінніший ресурс — чесний зворотний
                зв&apos;язок від тих, хто щодня стикається з реальними викликами на робочих місцях. Ця «цифрова тиша» коштує дорого: підвищена плинність
                кадрів, непомічене вигорання, накопичений невдоволення, що виходить назовні у найгірший момент.
                InsightHub будувався як антидот до цього явища — система, де кожен сигнал не просто записується,
                а обробляється, пріоритизується і стає видимим для всіх.
              </p>

              <span className="mb-3 block font-bold text-slate-900">AI як об&apos;єктивний медіатор</span>
              <p className="mb-6 text-sm leading-relaxed text-slate-600">
                Людський фактор у обробці фідбеку — це завжди ризик упередженості. Менеджер може відкласти
                незручне звернення, HR може суб&apos;єктивно оцінити тональність, а пріоритети розставляються на
                основі відносин, а не реальної гостроти проблеми. InsightHub виводить AI на роль нейтрального
                посередника: система аналізує кожне звернення за тональністю (позитивна / нейтральна / негативна),
                автоматично визначає рівень критичності (P1 — блокує роботу, P2 — знижує продуктивність,
                P3 — незначне або позитивне), і направляє до правильного відділу — HR, IT, Operations,
                Office Manager або Management. Жодної суб&apos;єктивщини. Жодних «я потім подивлюсь». Кожне звернення
                автоматично отримує конкретні AI-рекомендації та чіткий план дій для менеджменту — одразу після надходження.
              </p>

              <span className="mb-3 block font-bold text-slate-900">Transparency Board: Від анонімності до відповідальності</span>
              <p className="mb-0 text-sm leading-relaxed text-slate-600">
                Найсильніший страх співробітника — це не «мене покарають», а «моє звернення знову проігнорують».
                InsightHub вирішує це через Transparency Board — публічну дошку статусів, де кожен може бачити,
                на якому етапі знаходиться його звернення: «Open», «In Progress» або «Closed». Без розкриття
                особи, без деталей, які могли б ідентифікувати автора — лише прозорість процесу. Це замикає
                петлю зворотного зв&apos;язку: компанія демонструє, що чує. Людина бачить, що голос почутий.
                Довіра росте. І наступного разу — більше людей говорять відкрито, бо знають: це працює.
              </p>
            </div>
          </div>
        </section>

        {/* Як працює InsightHub */}
        <section className="mt-24">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Як працює InsightHub</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {howItWorks.map((item) => (
              <div key={item.step} className="rounded-3xl border border-white/80 bg-white/40 p-8 shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-2xl">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-100"><item.icon className="h-6 w-6 text-[#ea580c]" /></div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-400">Крок {item.step}</span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-slate-800">{item.title}</h3>
                <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Можливості */}
        <section className="mt-24">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Можливості InsightHub</h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
            {capabilities.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/80 bg-white/40 p-6 shadow-lg backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-xl">
                <span className={`inline-flex items-center justify-center rounded-xl p-2.5 ${item.iconBg}`}><item.icon className="h-5 w-5" /></span>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-800">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Mission */}
        <section className="mt-24">
          <div className="rounded-3xl border border-white/80 bg-white/40 px-8 py-14 text-center shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-2xl sm:px-12 sm:py-16">
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Створений, щоб подолати прірву між офісом та керівництвом.</h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg font-medium leading-relaxed text-slate-600">Більшість фідбеків губляться. InsightHub створений, щоб кожен голос був почутий, а рішення — зафіксовані.</p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-24">
          <div className="rounded-3xl border border-white/80 bg-white/40 p-8 shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.015] hover:shadow-2xl md:p-10">
            <h2 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">Часті питання</h2>
            <div className="mt-6 space-y-2">
              {faqItems.map((item, index) => (
                <div key={item.question} className="rounded-2xl border border-slate-200/80 bg-white/60 overflow-hidden backdrop-blur-sm">
                  <button type="button" onClick={() => setFaqOpen(faqOpen === index ? null : index)} className="flex w-full items-center justify-between px-5 py-4 text-left text-base font-semibold text-slate-800 transition hover:bg-slate-50/80">
                    <span>{item.question}</span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${faqOpen === index ? "rotate-180" : ""}`} />
                  </button>
                  {faqOpen === index && (
                    <div className="border-t border-slate-200/80 px-5 py-4"><p className="text-sm font-medium leading-relaxed text-slate-600">{item.answer}</p></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <DashboardFrame>
      <HomeContent />
    </DashboardFrame>
  );
}
