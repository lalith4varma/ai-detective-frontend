"use client";

import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import { Spinner } from "./StartCaseButton";
import type { ChatMessage, Person } from "@/lib/types";

// A chat panel that slides in from the right.
export default function InterrogationPanel({
  suspect,
  victimName,
  bodyFoundIn,
  messages,
  onAsk,
  onClose,
}: {
  suspect: Person;
  victimName: string;
  bodyFoundIn: string;
  messages: ChatMessage[];
  onAsk: (question: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const firstName = suspect.name.split(" ")[0];
  const victimFirstName = victimName.split(" ")[0];

  // Ready-made questions, so players know what suspects can answer.
  const suggestions = [
    "Where were you at 9:30 PM?",
    "Did you see anything unusual?",
    `How did you know ${victimFirstName}?`,
    `Did you have a reason to hurt ${victimFirstName}?`,
    `Were you in the ${bodyFoundIn}?`,
    "Is this item yours?",
  ];

  // Close with the Escape key.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    const ok = await onAsk(trimmed);
    setSending(false);

    if (ok) setQuestion("");
  }

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={`Questioning ${suspect.name}`}>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-stone-900/30 backdrop-blur-[2px]"
      />

      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in flex-col border-l border-stone-200 bg-white shadow-2xl">
        <header className="flex items-center gap-3 border-b border-stone-200 p-4">
          <Avatar name={suspect.name} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{suspect.name}</p>
            <p className="truncate text-sm text-stone-500">{suspect.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
            aria-label="Close"
          >
            ✕
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50/60 p-4">
          {messages.length === 0 && (
            <p className="mt-8 text-center text-sm text-stone-500">
              Ask {firstName} a question, or pick one below.
            </p>
          )}

          {messages.map((m) =>
            m.sender === "PLAYER" ? (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[85%] animate-pop-in rounded-2xl rounded-br-md bg-indigo-600 px-4 py-2.5 text-sm text-white">
                  {m.message}
                </p>
              </div>
            ) : (
              <div key={m.id} className="flex items-end gap-2">
                <Avatar name={suspect.name} size="sm" />
                <p className="max-w-[80%] animate-pop-in rounded-2xl rounded-bl-md border border-stone-200 bg-white px-4 py-2.5 text-sm leading-6">
                  {m.message}
                </p>
              </div>
            )
          )}

          {sending && (
            <div className="flex items-center gap-2 text-sm text-stone-500">
              <Spinner /> {firstName} is thinking…
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-stone-200 p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                disabled={sending}
                className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs text-stone-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(question);
            }}
            className="flex gap-2"
          >
            <label htmlFor="question" className="sr-only">
              Your question
            </label>
            <input
              id="question"
              autoFocus
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={500}
              placeholder={`Ask ${firstName} something…`}
              className="min-w-0 flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm outline-none transition placeholder:text-stone-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              disabled={sending || question.trim() === ""}
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              Ask
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
