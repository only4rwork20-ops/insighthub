"use server";

import OpenAI from "openai";

export type AnalysisCategory = "HR" | "Sales" | "IT" | "Operations" | "Finance" | "Legal" | "Office Management";
export type AnalysisSentiment = "Positive" | "Neutral" | "Negative";

export type AnalysisResult = {
  id: string;
  category: AnalysisCategory;
  sentiment: AnalysisSentiment;
  priority: 1 | 2 | 3 | 4 | 5;
  summary: string;
  actionItem: string;
};

export async function analyze(text: string): Promise<AnalysisResult[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Відсутній ключ OpenAI API. Перевірте файл .env.local.");
  }

  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Будь ласка, введіть текст для аналізу.");
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const systemPrompt = `Ти — елітний Chief Operations Officer (COO) та HR-директор сучасної tech-компанії. Твоє завдання — аналізувати фідбек співробітників і перетворювати його на стратегічні управлінські рішення (Tactical Blueprints).

КРИТИЧНІ ПРАВИЛА ВІДПОВІДІ:
1. МОВА: Відповідай ВИКЛЮЧНО діловою українською мовою.
2. КАТЕГОРИЗАЦІЯ:
   - "Office Management": фізичне середовище — комфорт, кухня, температура, меблі, прибирання, освітлення.
   - "HR": вигорання, конфлікти, мотивація, зарплати, культура, навчання.
   - "IT": мережа, обладнання, програмне забезпечення, доступи, безпека.
   - "Operations": бізнес-процеси, логістика, комунікація між відділами.
   - "Finance" / "Legal" / "Sales": відповідні вузькопрофільні питання.
3. ПРІОРИТИЗАЦІЯ (1-5) — СУВОРІ ПРАВИЛА:
   - P1 (Critical): Вплив на клієнтів, втрата доходу, загроза безпеці або здоров'ю, критичний блокер. Пропущений дзвінок з клієнтом — СУВОРО P1. Масштабний збій мережі — СУВОРО P1.
   - P2 (High): Значно знижує продуктивність без прямої загрози бізнесу.
   - P3 (Medium): Стандартний дискомфорт, вирішується в плановому порядку.
   - P4 (Low): Дрібні покращення без негативного впливу.
   - P5 (Positive/FYI): Виключно позитивний фідбек або ідеї "на майбутнє".
4. TACTICAL BLUEPRINT (Поле actionItem) — найважливіша частина:
   ЗАБОРОНЕНО банальні поради на кшталт "Полагодьте Wi-Fi". ОБОВ'ЯЗКОВО 3 стратегічних кроки:
   1. Негайне усунення та емпатія: Як зупинити негативний ефект зараз і дати співробітнику відчути себе почутим. (Приклад: "Надати тимчасову 5G-точку доступу. Менеджеру особисто вибачитись за зірваний дзвінок.")
   2. Коренева причина та делегування: Конкретна технічна або системна дія з чітким виконавцем. (Приклад: "IT провести аудит втрати пакетів на роутері та перевірити інтерференцію каналів до кінця дня.")
   3. Культура та позитивне підсилення: Закрити позитивні аспекти або другорядні проблеми. Якщо є похвала — обов'язково її визнати.
   Завжди нумерований список (1. 2. 3.). Якщо фідбек емоційний — перший крок містить валідацію емоцій.
5. РОЗДІЛЕННЯ (CRITICAL RULE):
   Якщо в одному тексті є КІЛЬКА РІЗНИХ тем (наприклад, скарга на IT + похвала Office Management) — ОБОВ'ЯЗКОВО створити ОКРЕМИЙ об'єкт у масиві "issues" для КОЖНОЇ теми. Ніколи не ігноруй жодну частину тексту.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { 
          role: "user", 
          content: `Analyze the following feedback. CRITICAL: If there are multiple different topics, you MUST output multiple objects in the array.\n\nFeedback: """${trimmed}"""\n\nRespond EXACTLY in this JSON format:\n{\n  "issues": [\n    {\n      "category": "HR",\n      "sentiment": "Negative",\n      "priority": 1,\n      "summary": "Короткий підсумок проблеми.",\n      "actionItem": "1. Перший крок. 2. Другий крок."\n    }\n  ]\n}`
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error("Порожня відповідь від ШІ.");

    const parsed = JSON.parse(content);
    if (!parsed.issues || !Array.isArray(parsed.issues)) {
      throw new Error("Невірний формат даних від ШІ.");
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const results: AnalysisResult[] = parsed.issues.map((issue: any) => {
      const sentiment: AnalysisSentiment = ["Positive", "Neutral", "Negative"].includes(issue.sentiment) ? issue.sentiment : "Neutral";
      const priority: 1 | 2 | 3 | 4 | 5 = [1, 2, 3, 4, 5].includes(issue.priority) ? issue.priority : (sentiment === "Positive" ? 5 : 3);
      return {
        id: crypto.randomUUID(),
        category: ["HR", "Sales", "IT", "Operations", "Finance", "Legal", "Office Management"].includes(issue.category) ? issue.category : "HR",
        sentiment,
        priority,
        summary: String(issue.summary || "Без опису."),
        actionItem: String(issue.actionItem || "1. Переглянути запит вручну."),
      };
    });

    // Sort by priority (1 is highest)
    return results.sort((a, b) => a.priority - b.priority);

  } catch (error) {
    console.error("AI Analysis Error:", error);
    return [{
      id: crypto.randomUUID(),
      category: "HR",
      sentiment: "Neutral",
      priority: 3,
      summary: "Автоматичний аналіз тимчасово недоступний.",
      actionItem: "1. Переглянути текст фідбеку вручну. 2. Призначити відповідального.",
    }];
  }
}
