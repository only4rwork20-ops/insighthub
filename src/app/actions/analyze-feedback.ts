"use server";

import OpenAI from "openai";

const VALID_DEPARTMENTS = ["HR", "IT", "Operations", "Office Manager", "Management"] as const;
type Department = (typeof VALID_DEPARTMENTS)[number];

export type FeedbackTicket = {
  extracted_text: string;
  sentiment: "positive" | "negative";
  priority: 1 | 2 | 3 | 4 | 5;
  department: Department;
  actions: string[];
};

// Keep legacy alias so any other imports don't break
export type FeedbackAnalysis = FeedbackTicket;

const SYSTEM_PROMPT = `Ти — Senior Operations Director, що аналізує фідбек співробітників.

АБСОЛЮТНЕ ПРАВИЛО: Навіть якщо фідбек складається лише з 1-2 слів (наприклад, 'кава супер'), ти СУВОРО ЗОБОВ'ЯЗАНИЙ повернути масив з 1 об'єктом. НІКОЛИ не повертай порожній масив.

АБСОЛЮТНЕ ПРАВИЛО ЩОДО СПАМУ: Якщо текст є безглуздим набором літер, цифр (наприклад, '123', 'asdfg') або не несе жодного сенсу — СУВОРО поверни тільки такий JSON: { "is_spam": true }. Більше нічого не аналізуй.

АБСОЛЮТНЕ ПРАВИЛО СЛЕНГУ: Розумій офісний сленг. Наприклад, 'вікно сіфонить' означає, що з нього дме холодний повітря. Це технічна несправність -> NEGATIVE.

КРИТИЧНА ІНСТРУКЦІЯ: Якщо фідбек містить ВИРАЗНО РІЗНІ емоційні частини (наприклад, похвала за командний захід І скарга на зламаний Wi-Fi) — ти ЗОБОВ'ЯЗАНИЙ розбити їх на ОКРЕМІ аналітичні об'єкти (один POSITIVE, один NEGATIVE).

ПРАВИЛО СЕНТИМЕНТУ: Ти зобов'язаний обрати лише один із двох статусів: POSITIVE або NEGATIVE. NEUTRAL не існує. Якщо це пропозиція щодо покращення або конструктивна критика — став NEGATIVE (бо це те, що потребує виправлення). Якщо це чиста подяка або успіх — став POSITIVE.

Результат — суворо валідний JSON-МАСИВ об'єктів без markdown, без code fences, без пояснень.
Навіть якщо є лише одна тема — повертай масив з одним елементом.

Формат кожного об'єкта:
{
  "extracted_text": "Витягуй ПОВНИЙ контекст проблеми. Якщо клієнт розлючений або втрачено гроші — це МАЄ бути в тексті.",
  "sentiment": "POSITIVE" | "NEGATIVE",
  "department": "HR" | "IT" | "Operations" | "Office Manager" | "Management",
  "priority": "P1" | "P2" | "P3" | "P4" | "P5",
  "action_steps": ["крок 1", "крок 2", "крок 3"]
}

=== ПРІОРИТИЗАЦІЯ (5 рівнів) ===
Оцінюй пріоритет ВИКЛЮЧНО на основі витягнутого тексту цього тікету.
P1 (КРИТИЧНИЙ): Витік даних, юридичні ризики, GDPR, компрометація паспортних даних, масштабна втрата доходу (50 000+), зрив ключового контракту. Негайна ескалація до керівництва.
P2 (БЛОКЕР): Внутрішні збої, що зупиняють роботу: Wi-Fi не працює, CRM/система недоступна, відсутній інтернет, технічний збій, що блокує команду.
P3 (ЩОДЕННЕ ТЕРТЯ): Зламаний стілець, немає води/кави, несправна техніка без критичного впливу, незручності офісу.
P4 (ДРІБНА ПРОПОЗИЦІЯ): Незначні покращення: килимки для миші, естетика, незначні зручності.
P5 (МРІЇ / ПОДЯКА): Позитивний фідбек, похвала команді, нереалістичні побажання (басейн на даху), вдячність.

=== МАРШРУТИЗАЦІЯ ПО ВІДДІЛАХ ===
При змішаному фідбеку — маршрутизуй до відділу, що вирішує НАЙКРИТИЧНІШИЙ аспект цього конкретного об'єкта.
"Office Manager": фізичне середовище офісу — комфорт, кухня, кава, прибирання, освітлення, кондиціонер, меблі, паркінг, охорона. НЕ використовуй "Facilities" або "Office".
"HR": вигорання, конфлікти, мотивація, культура, навчання, зарплати.
"IT": мережа, обладнання, програмне забезпечення, доступи, безпека.
"Operations": бізнес-процеси, крос-командна комунікація, логістика.
"Management": стратегія, рішення керівництва, організаційні зміни.

=== ACTION STEPS (найважливіша частина) ===
АБСОЛЮТНА ЗАБОРОНА: НІЯКОЇ ВОДИ, ЕМПАТІЇ, ВИБАЧЕНЬ ЧИ ПОДЯК. ЗАБОРОНЕНО використовувати фрази типу "Висловити вдячність", "Передати подяку", "Вибачитися", "Заспокоїти співробітника", "Сказати спасибі".
Менеджери самі знають, що треба бути ввічливими. Твоя задача — дати СУТО ПРАКТИЧНІ, ОПЕРАЦІЙНІ ТА БІЗНЕСОВІ КРОКИ для вирішення ситуації або закріплення успіху.
Генеруй 1-3 КОНКРЕТНИХ кроки:
- Для проблем (Negative): Тільки фізичні, технічні або процесні дії (наприклад: "Викликати майстра для ремонту кондиціонера", "Доручити IT-відділу замінити роутер", "Створити заявку на закупівлю").
- Для пропозицій (Negative): Тільки управлінські дії (наприклад: "Розрахувати бюджет на закупівлю блокнотів", "Зібрати цінові пропозиції від підрядників").
- Для подяк/позитиву (Positive) (наприклад, "Кава супер", "Крісла зручні"): Тільки системні дії (наприклад: "Зафіксувати цей сорт кави як стандартний для щомісячних закупівель", "Продовжити контракт з поточним постачальником меблів").
Усі кроки — виключно ділова українська мова, коротко і по суті.`;


function parseTicket(raw: Record<string, unknown>): FeedbackTicket {
  const extracted_text = String(raw.extracted_text || "").trim();

  const rawSentiment = String(raw.sentiment ?? "").toUpperCase();
  // NEUTRAL is not a valid value — map it and any unknown to "negative"
  const sentiment: FeedbackTicket["sentiment"] =
    rawSentiment === "POSITIVE" ? "positive" : "negative";

  const rawPriorityNum = Number(String(raw.priority ?? "").replace("P", ""));
  let priority: 1 | 2 | 3 | 4 | 5 = ([1, 2, 3, 4, 5] as number[]).includes(rawPriorityNum)
    ? (rawPriorityNum as 1 | 2 | 3 | 4 | 5) : 3;

  // SURGICAL OVERRIDE: Only scan the extracted snippet, never positive tickets.
  if (sentiment !== "positive") {
    const snippet = String(raw.extracted_text || "").toLowerCase();
    const p1Words = ['витік', 'паспортні', 'податкова', 'gdpr', 'критично', '50 000', 'зірвався'];
    const p2Words = ['wi-fi', 'wifi', 'інтернет', 'crm', 'не працює', 'терміново'];
    const p3Words = ['зламався', 'стілець', 'вода', 'неможливо'];

    if (p1Words.some(w => snippet.includes(w))) {
      priority = 1;
    } else if (p2Words.some(w => snippet.includes(w))) {
      priority = Math.min(priority, 2) as 1 | 2 | 3 | 4 | 5;
    } else if (p3Words.some(w => snippet.includes(w))) {
      priority = Math.min(priority, 3) as 1 | 2 | 3 | 4 | 5;
    }
  }

  // Accept both "Office" and "Office Manager" from the AI, normalise to our valid value
  const rawDept = String(raw.department ?? "").trim();
  const normalisedDept = rawDept === "Office" ? "Office Manager" : rawDept;
  const department: Department = (VALID_DEPARTMENTS as readonly string[]).includes(normalisedDept)
    ? (normalisedDept as Department)
    : "HR";

  // AI uses "action_steps" key per the new prompt; fall back to "actions" for resilience
  const rawActions = raw.action_steps ?? raw.actions;
  const actions: string[] = Array.isArray(rawActions)
    ? rawActions.map((a) => String(a).trim()).filter(Boolean).slice(0, 3)
    : [];

  while (actions.length < 2) actions.push("Оновити статус після вирішення.");

  return { extracted_text, sentiment, priority, department, actions };
}

export async function analyzeFeedback(content: string): Promise<FeedbackTicket[]> {
  const trimmed = content.trim();
  if (!trimmed) throw new Error("Feedback text is empty.");

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY in .env.local.");
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  try {
    // json_object mode requires a root object — we use a "tickets" envelope
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            SYSTEM_PROMPT +
            '\n\nВАЖЛИВО: Обгорни свою відповідь у JSON-об\'єкт з ключем "tickets": { "tickets": [...] }',
        },
        {
          role: "user",
          content: `Проаналізуй цей фідбек і поверни ТІЛЬКИ JSON:\n\n"""${trimmed}"""`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let parsed: Record<string, any> = {};
    try {
      parsed = JSON.parse(raw) as Record<string, unknown>;
    } catch (e) {
      console.error("analyzeFeedback JSON parse error:", e);
    }

    // Spam interceptor — AI flagged the input as meaningless
    if (parsed.is_spam || (Array.isArray(parsed.tickets) && parsed.tickets[0]?.is_spam)) {
      throw new Error("Спам-фільтр: будь ласка, опишіть проблему більш змістовно.");
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let ticketsRaw: any[] = [];

    // Aggressively hunt for the array in the AI's response
    if (Array.isArray(parsed.tickets) && parsed.tickets.length > 0) {
      ticketsRaw = parsed.tickets;
    } else if (Array.isArray(parsed) && (parsed as unknown[]).length > 0) {
      ticketsRaw = parsed as unknown[];
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = parsed as any;
      const anyArray = Object.values(p).find(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (v) => Array.isArray(v) && (v as any[]).length > 0,
      );
      if (anyArray) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ticketsRaw = anyArray as any[];
      } else if (
        Object.keys(p).length > 0 &&
        (p.sentiment || p.extracted_text || p.department)
      ) {
        ticketsRaw = [p]; // Wrap a single bare object in an array
      }
    }

    // DYNAMIC FALLBACK: If AI still failed, NEVER lose the user's text.
    if (ticketsRaw.length === 0) {
      console.error("analyzeFeedback: AI returned empty or invalid shape. Raw:", raw);
      return [{
        extracted_text: trimmed,
        sentiment: "negative" as const,
        priority: 3 as const,
        department: "Office Manager" as const,
        actions: [
          "Зв'язатися з автором для уточнення деталей.",
          "Перевірити вказану локацію або систему на наявність несправностей.",
        ],
      }];
    }

    return ticketsRaw.map((t) => parseTicket(t as Record<string, unknown>));
  } catch (error: unknown) {
    // If it's our explicit spam error, throw it all the way up to the client UI
    if (error instanceof Error && error.message.includes("Спам-фільтр")) {
      throw error;
    }

    // Otherwise, it's a real API or network crash, so use the dynamic fallback
    console.error("analyzeFeedback error:", error);
    return [{
      extracted_text: content.trim(),
      sentiment: "negative" as const,
      priority: 3 as const,
      department: "IT" as const,
      actions: [
        "Перевірити інтеграцію з OpenAI.",
        "Переглянути оригінальне звернення.",
        "Оновити статус вручну.",
      ],
    }];
  }
}
