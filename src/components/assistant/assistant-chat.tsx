"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Send, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { BrandMascot } from "@/components/site/brand-mascot";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { assistantLimit, type AssistantError, type AssistantReply } from "@/lib/assistant/contracts";
import "./assistant-chat.css";

type Turn = { id: number; question: string; reply?: AssistantReply; error?: AssistantError };
const topicRoutes = { about: routes.about, registration: routes.signUp, applications: routes.explore, instructor: routes.instructorApply, catalog: routes.explore, outside: routes.contact };

export function AssistantChat() {
  const t = useTranslations("Assistant");
  const locale = useLocale();
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const nextId = useRef(0);
  const running = useRef(false);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (log.current && open) log.current.scrollTop = log.current.scrollHeight;
  }, [open, turns, pending]);

  async function send(question: string, retryId?: number) {
    const message = question.trim();
    if (!message || running.current) return;
    running.current = true;
    setPending(true);
    setDraft("");
    const id = retryId ?? nextId.current++;
    const previous = turns.findLast((turn) => turn.id < id && turn.reply)?.question ?? "";
    setTurns((current) => [...current.filter((turn) => turn.id !== id), { id, question: message }].slice(-10));
    let result: Pick<Turn, "reply" | "error">;
    try {
      const response = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(22_000),
        body: JSON.stringify({ locale, question: message, previous }),
      });
      result = response.ok ? { reply: await response.json() as AssistantReply } : {
        error: ({ 400: "invalid", 429: "limited", 503: "unavailable" } as Record<number, AssistantError>)[response.status] ?? "failed",
      };
    } catch {
      result = { error: "failed" };
    }
    setTurns((current) => current.map((turn) => turn.id === id ? { ...turn, ...result } : turn));
    running.current = false;
    setPending(false);
  }

  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger className="assistant-launcher button" title={t("open")} aria-label={t("open")}><BrandMascot /></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="assistant-overlay" />
      <Dialog.Content className="assistant-dialog" onOpenAutoFocus={(event) => {
        event.preventDefault();
        field.current?.focus({ preventScroll: true });
      }}>
        <header className="assistant-heading">
          <BrandMascot />
          <div><Dialog.Title>{t("title")}</Dialog.Title><Dialog.Description>{t("description")}</Dialog.Description></div>
          <Dialog.Close className="icon-button" aria-label={t("close")}><X size={20} aria-hidden="true" /></Dialog.Close>
        </header>
        <div className="assistant-log" ref={log} role="log" aria-live="polite">
          {turns.length === 0 && <div className="assistant-empty"><p>{t("welcome")}</p>
            <div className="assistant-prompts">{(["catalog", "registration", "instructor"] as const).map((topic) =>
              <button type="button" key={topic} onClick={() => void send(t(`prompts.${topic}`))}>{t(`prompts.${topic}`)}</button>)}</div>
          </div>}
          {turns.map(({ id, question, reply, error }) => <div className="assistant-turn" key={id}>
            <p className="assistant-user">{question}</p>
            {reply && <div className="assistant-answer">
              <p>{reply.topic === "catalog" && reply.listings.length === 0 ? t("noMatches") : t(`answers.${reply.topic}`)}</p>
              {reply.listings.length > 0 && <ul>{reply.listings.map((listing) =>
                <li key={listing.slug}><Link href={`${listing.kind === "course" ? routes.courses : routes.workshops}/${encodeURIComponent(listing.slug)}`}>{listing.title}</Link>
                  <span>{listing.price === 0 ? t("free") : new Intl.NumberFormat(locale, { style: "currency", currency: "AZN" }).format(listing.price)}</span></li>)}</ul>}
              <Link className="auth-link" href={topicRoutes[reply.topic]}>{t(`links.${reply.topic}`)}</Link>
            </div>}
            {error && <div className="assistant-answer" role="status"><p>{t(`errors.${error}`)}</p>
              {error === "unavailable" && <p><Link className="auth-link" href={routes.explore}>{t("links.catalog")}</Link></p>}
              {id === turns.at(-1)?.id && <button type="button" className="auth-link" disabled={pending} onClick={() => void send(question, id)}>{t("retry")}</button>}</div>}
          </div>)}
          {pending && <p className="assistant-answer" role="status">{t("loading")}</p>}
        </div>
        <form className="assistant-form" onSubmit={(event) => { event.preventDefault(); void send(draft); }}>
          <label className="sr-only" htmlFor="assistant-question">{t("question")}</label>
          <textarea ref={field} id="assistant-question" value={draft} onChange={(event) => setDraft(event.target.value)}
            maxLength={assistantLimit} rows={2} placeholder={t("question")} aria-describedby="assistant-privacy" required />
          <button className="button" type="submit" disabled={pending || !draft.trim()} aria-label={t("send")}><Send size={19} aria-hidden="true" /></button>
          <small id="assistant-privacy">{t("privacy")}</small>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
