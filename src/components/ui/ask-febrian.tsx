"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, MessageSquare, Minus, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import type { Answer } from "@/lib/portfolio-search";
import { detectLanguage, type Language } from "@/lib/ask-language";
import {
  clearTurns, conversationId, newTurn, panelOpen, readTurns, rememberPanel, saveTurn, watchHistory, type Turn,
} from "@/lib/chat-history";
import "@/styles/ask.css";

const prompts = [
  ["Explore projects", "What projects has Febrian worked on?"],
  ["See his tech stack", "What technologies does Febrian use?"],
  ["How can I collaborate?", "How can I collaborate with Febrian?"],
];

const promptsId = [
  ["Jelajahi proyek", "Proyek apa saja yang pernah dibuat Febrian?"],
  ["Lihat teknologi", "Teknologi apa yang digunakan Febrian?"],
  ["Bagaimana cara berkolaborasi?", "Bagaimana cara berkolaborasi dengan Febrian?"],
];

function Monogram() {
  return <span className="ask-mark" aria-hidden="true">mf.</span>;
}

function Reply({ answer, close }: { answer: Answer; close: () => void }) {
  const id = answer.language === "id";
  const [rating, setRating] = useState<"up" | "down" | null>(null);
  return (
    <>
      <p>{answer.text}</p>
      {!!answer.items.length && (
        <ul>
          {answer.items.map(item => <li key={item.title}><strong>{item.title}</strong> — {item.detail}</li>)}
        </ul>
      )}
      {!!answer.sources.length && (
        <div className="ask-references">
          <p className="micro">{id ? "Sumber dari portofolio" : "Sources from portfolio"}</p>
          <div className="ask-links">
            {answer.sources.map(({ href, label }) => {
              const content = <>{label}<ArrowUpRight size={15} aria-hidden="true" /></>;
              if (href.startsWith("/#")) {
                return <a key={href} href={href} data-section-link onClick={close}>{content}</a>;
              }
              if (href.startsWith("/work/")) {
                return <Link key={href} href={href} onNavigate={close}>{content}</Link>;
              }
              return <a key={href} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener">{content}</a>;
            })}
            <div className="ask-rating" role="group" aria-label={id ? "Nilai jawaban untuk sesi ini" : "Rate this answer for this session"}>
              <button type="button" aria-label={id ? "Membantu" : "Helpful"} aria-pressed={rating === "up"}
                onClick={() => setRating(rating === "up" ? null : "up")}><ThumbsUp size={16} /></button>
              <button type="button" aria-label={id ? "Kurang membantu" : "Not helpful"} aria-pressed={rating === "down"}
                onClick={() => setRating(rating === "down" ? null : "down")}><ThumbsDown size={16} /></button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function AskFebrian({ language: siteLanguage }: { language: Language }) {
  const id = siteLanguage === "id";
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const active = useRef<AbortController | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<Turn | null>(null);
  const last = turns.at(-1);
  const busy = !!pending;
  const scrollPosition = useRef<number | null>(null);

  function openPanel() {
    dialog.current?.showModal();
    rememberPanel(true);
    const area = log.current;
    if (area) area.scrollTop = scrollPosition.current ?? area.scrollHeight;
  }

  function minimize() {
    scrollPosition.current = log.current?.scrollTop ?? null;
    rememberPanel(false);
    dialog.current?.close();
  }

  useEffect(() => {
    function restore(reset: boolean) {
      if (reset) {
        active.current?.abort();
        active.current = null;
        setPending(null);
        setDraft("");
      }
      setTurns(readTurns());
    }
    const unsubscribe = watchHistory(restore);
    const frame = requestAnimationFrame(() => {
      restore(false);
      if (panelOpen()) openPanel();
    });
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      active.current?.abort();
    };
  }, []);
  useEffect(() => {
    const area = log.current;
    scrollPosition.current = null;
    if (!area?.lastElementChild || !dialog.current?.open) return;
    area.scrollTop = (area.lastElementChild as HTMLElement).offsetTop - 16;
  }, [turns, pending]);

  function reset() {
    active.current?.abort();
    active.current = null;
    clearTurns();
    setPending(null);
    setTurns([]);
    setDraft("");
    input.current?.focus();
  }

  async function send(question: string) {
    question = question.trim();
    if (!question || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const conversation = conversationId();
    const language = detectLanguage(question, last?.language ?? siteLanguage);
    const turn = newTurn(question, language);
    function finish(reply: Turn) {
      if (controller.signal.aborted || conversation !== conversationId()) return;
      saveTurn(conversation, reply);
      setPending(null);
      setTurns(history => [...history.filter(item => item.key !== reply.key), reply].sort((a, b) => a.key.localeCompare(b.key)));
    }
    setPending(turn);
    setDraft("");
    input.current?.focus();
    try {
      const seen = [...new Set(turns.flatMap(({ answer }) => [
        ...(answer?.sources.map(source => source.label) ?? []),
        ...(answer?.items.map(item => item.title) ?? []),
      ]))].slice(-60);
      const previous = [...new Set([
        ...(last?.answer?.items.map(item => item.title) ?? []),
        ...(last?.answer?.sources.map(source => source.label) ?? []),
      ])].slice(0, 3);
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, language, previous, seen }),
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (response.status === 429) {
        const error = language === "id" ? "Tunggu satu menit sebelum bertanya lagi." : "Please wait a minute before asking again.";
        finish({ ...turn, error });
        return;
      }
      if (!response.ok) throw new Error("Request failed");
      const answer: Answer = await response.json();
      finish({ ...turn, answer });
    } catch {
      if (!controller.signal.aborted) {
        const error = language === "id" ? "Portofolio belum bisa diakses. Silakan coba lagi." : "I couldn’t reach the portfolio. Please try again.";
        finish({ ...turn, error });
      }
    } finally {
      if (active.current === controller) active.current = null;
    }
  }

  return (
    <aside aria-label={id ? "Asisten portofolio" : "Portfolio assistant"}>
      <button type="button" className="ask-launch" aria-haspopup="dialog"
        onClick={openPanel}>
        <MessageSquare size={20} aria-hidden="true" /> Ask Febrian <span />
      </button>
      <dialog className="ask" ref={dialog} aria-labelledby="ask-title"
        onCancel={minimize} onClick={event => { if (event.target === event.currentTarget) minimize(); }}>
        <div className="ask-shell">
          <header>
            <Monogram />
            <div>
              <h2 id="ask-title">Ask Febrian.</h2>
              <p>{id ? "Asisten AI portofolio" : "AI portfolio assistant"}</p>
            </div>
            <button type="button" aria-label={id ? "Chat baru" : "New chat"} title={id ? "Chat baru" : "New chat"} onClick={reset}><Plus size={20} /></button>
            <button type="button" aria-label={id ? "Minimalkan chat" : "Minimize chat"} title={id ? "Minimalkan" : "Minimize"} onClick={minimize}><Minus size={20} /></button>
          </header>
          <div className="ask-body" ref={log} role="log" aria-label={id ? "Percakapan" : "Conversation"} aria-relevant="additions text">
            {!turns.length && !pending && (
              <div className="ask-welcome">
                <h3 className="display">{id ? "Mari bicara" : "Let’s talk"}<span>.</span></h3>
                <p>{id ? "Tanyakan profil, karya, keahlian, atau kontak Febrian." : "Ask about Febrian’s profile, work, skills, or contact details."}</p>
                {(id ? promptsId : prompts).map(([label, question]) => (
                  <button type="button" key={label} onClick={() => send(question)}>
                    {label}<ArrowUpRight size={18} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
            {(pending ? [...turns, pending] : turns).map(({ key, question, language, answer, error }) => (
              <div className="ask-turn" lang={language} key={key}>
                <p className="ask-question">{question}</p>
                <div className="ask-reply">
                  <Monogram />
                  <div>
                    <strong>{answer && !answer.generated ? (language === "id" ? "Portofolio" : "Portfolio") : "Febrian AI"}</strong>
                    {answer ? <Reply answer={answer} close={minimize} /> :
                      error ? <p>{error}</p> :
                        <p className="ask-pending">{language === "id" ? "Mencari di portofolio" : "Searching portfolio"} <span /><span /><span /></p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={event => { event.preventDefault(); send(draft); }}>
            <input ref={input} value={draft} maxLength={400} aria-label={id ? "Tanya tentang Febrian" : "Ask about Febrian"} aria-describedby="ask-notice" autoComplete="off"
              placeholder={id ? "Tulis pertanyaan..." : "Ask me anything..."} onChange={event => setDraft(event.target.value)} />
            <button type="submit" aria-label={id ? "Kirim pertanyaan" : "Send question"} disabled={busy || !draft.trim()}><ArrowUp size={18} /></button>
          </form>
          <p id="ask-notice" className="ask-notice">
            {id ? "AI bisa keliru. Periksa sumber jawaban." : "AI can make mistakes. Check the sources."}
          </p>
        </div>
      </dialog>
    </aside>
  );
}
