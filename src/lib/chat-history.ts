import { z } from "zod";
import type { Language } from "./ask-language";
import type { Answer } from "./portfolio-search";

export type Turn = {
  key: string;
  question: string;
  language: Language;
  answer?: Answer;
  error?: string;
};

const prefix = "ask-febrian:v1:";
const conversation = prefix + "conversation";
const panel = prefix + "panel";
const language = z.enum(["en", "id"]);

export function newTurn(question: string, language: Language): Turn {
  return { key: Date.now() + "-" + crypto.randomUUID(), question, language };
}

const savedTurn = z.object({
  key: z.string(), question: z.string(), language, error: z.string().optional(),
  answer: z.object({
    text: z.string(), generated: z.boolean(), language,
    items: z.array(z.object({ title: z.string(), detail: z.string() })),
    sources: z.array(z.object({
      label: z.string(),
      href: z.string().regex(/^(?:\/(?:#[a-z-]+|work\/[a-z0-9-]+|documents\/[\w.-]+\.pdf)|https:\/\/[^\s]+|mailto:[^?\s]+)$/i),
    })),
  }).optional(),
}).refine(turn => turn.error || turn.answer);

// Storage may be disabled. Keep the active conversation usable in memory.
function stored<T>(read: () => T, fallback: T): T {
  try { return read(); } catch { return fallback; }
}

export function panelOpen() {
  return stored(() => sessionStorage.getItem(panel) === "open", false);
}

export function rememberPanel(open: boolean) {
  stored(() => sessionStorage.setItem(panel, open ? "open" : "closed"), undefined);
}

export function conversationId() {
  return stored(() => localStorage.getItem(conversation) ?? "initial", "initial");
}

function turnPrefix(id: string) {
  return prefix + id + ":";
}

export function readTurns(): Turn[] {
  const current = turnPrefix(conversationId());
  return stored(() => Object.keys(localStorage).filter(key => key.startsWith(current)).sort().flatMap(key => {
    const result = stored(() => savedTurn.safeParse(JSON.parse(localStorage.getItem(key) ?? "null")), null);
    return result?.success ? [result.data] : [];
  }), []);
}

// One key per reply keeps concurrent tabs from overwriting each other's messages.
export function saveTurn(id: string, turn: Turn) {
  if (conversationId() !== id) return;
  stored(() => localStorage.setItem(turnPrefix(id) + turn.key, JSON.stringify(turn)), undefined);
}

export function clearTurns() {
  const previous = turnPrefix(conversationId());
  stored(() => {
    localStorage.setItem(conversation, crypto.randomUUID());
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(previous)) localStorage.removeItem(key);
    }
  }, undefined);
}

export function watchHistory(update: (reset: boolean) => void) {
  function onStorage({ key }: StorageEvent) {
    if (!key || key === conversation) update(true);
    else if (key.startsWith(turnPrefix(conversationId()))) update(false);
  }
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}
