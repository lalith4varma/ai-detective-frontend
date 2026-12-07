"use client";

import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import { Spinner } from "./StartCaseButton";
import { errorMessage } from "@/lib/api";
import type { Accusation, Option, Person } from "@/lib/types";

export default function AccuseDialog({
  suspects,
  motives,
  methods,
  cluesFound,
  onAccuse,
  onClose,
}: {
  suspects: Person[];
  motives: Option[];
  methods: Option[];
  cluesFound: number;
  onAccuse: (accusation: Accusation) => Promise<void>;
  onClose: () => void;
}) {
  const [characterId, setCharacterId] = useState("");
  const [motive, setMotive] = useState("");
  const [method, setMethod] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, submitting]);

  const accused = suspects.find((s) => s.id === characterId);
  const ready = Boolean(characterId && motive && method) && cluesFound > 0;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!ready) return;

    setSubmitting(true);
    setError(null);

    try {
      await onAccuse({ characterId, motive, method });
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accuse-title"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={() => !submitting && onClose()}
        className="fixed inset-0 animate-fade-in bg-stone-900/30 backdrop-blur-[2px]"
      />

      <form
        onSubmit={submit}
        className="relative w-full max-w-2xl animate-pop-in rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl sm:p-8"
      >
        <h2 id="accuse-title" className="text-2xl font-bold">
          Make your accusation
        </h2>
        <p className="mt-1 text-sm text-stone-500">
          You only get one chance. The killer is worth 60 points, the motive 20, and the method 20.
        </p>

        {cluesFound === 0 && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
            Find at least one clue before you accuse someone.
          </p>
        )}

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold">1. Who did it?</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {suspects.map((s) => (
              <label
                key={s.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                  characterId === s.id
                    ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600"
                    : "border-stone-200 hover:border-stone-300"
                }`}
              >
                <input
                  type="radio"
                  name="suspect"
                  value={s.id}
                  checked={characterId === s.id}
                  onChange={() => setCharacterId(s.id)}
                  className="sr-only"
                />
                <Avatar name={s.name} size="sm" />
                <span>
                  <span className="block text-sm font-medium">{s.name}</span>
                  <span className="block text-xs text-stone-500">{s.occupation}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <ChoiceGroup legend="2. Why?" name="motive" options={motives} value={motive} onChange={setMotive} />
        <ChoiceGroup legend="3. How?" name="method" options={methods} value={method} onChange={setMethod} />

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-medium transition hover:bg-stone-50"
          >
            Keep investigating
          </button>
          <button
            type="submit"
            disabled={!ready || submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-red-600/30 transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting && <Spinner />}
            {accused ? `Accuse ${accused.name}` : "Accuse"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ChoiceGroup({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="mt-6">
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm transition ${
              value === o.value
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-stone-300 hover:border-stone-400"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
