"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, errorMessage } from "@/lib/api";
import type { Accusation, GameState, Room } from "@/lib/types";
import AccuseDialog from "./AccuseDialog";
import InterrogationPanel from "./InterrogationPanel";
import Notebook from "./Notebook";
import RoomGrid from "./RoomGrid";
import StartCaseButton, { Spinner } from "./StartCaseButton";
import SuspectList from "./SuspectList";
import VerdictView from "./VerdictView";

type Tab = "suspects" | "rooms" | "notebook";
type Toast = { kind: "success" | "info" | "error"; text: string };

// Holds the game. The SERVER is the source of truth: after every action we
// replace our state with the game state the API sends back, so the browser
// never decides anything about the game by itself.
export default function GameScreen({ investigationId }: { investigationId: string }) {
  const [game, setGame] = useState<GameState | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [busyRoomId, setBusyRoomId] = useState<string | null>(null);
  const [newClueIds, setNewClueIds] = useState<Set<string>>(new Set());
  const [talkingToId, setTalkingToId] = useState<string | null>(null);
  const [accusing, setAccusing] = useState(false);
  const [tab, setTab] = useState<Tab>("rooms");

  // Load the game when the page opens (also works after a page refresh).
  useEffect(() => {
    let cancelled = false;

    api
      .getInvestigation(investigationId)
      .then((state) => {
        if (!cancelled) setGame(state);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof ApiError ? err : new ApiError(0, errorMessage(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [investigationId]);

  // Hide the toast message after a few seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  async function handleSearch(room: Room) {
    setBusyRoomId(room.id);

    try {
      const result = await api.searchRoom(investigationId, room.id);
      setGame(result.state);
      setNewClueIds(new Set(result.newClueIds));
      setToast({ kind: result.newClueIds.length > 0 ? "success" : "info", text: result.message });
    } catch (err) {
      setToast({ kind: "error", text: errorMessage(err) });
    } finally {
      setBusyRoomId(null);
    }
  }

  async function handleAsk(question: string): Promise<boolean> {
    if (!talkingToId) return false;

    try {
      const result = await api.interrogate(investigationId, talkingToId, question);
      setGame(result.state);
      return true;
    } catch (err) {
      setToast({ kind: "error", text: errorMessage(err) });
      return false;
    }
  }

  async function handleAccuse(accusation: Accusation) {
    // Errors are shown inside the dialog, so they're not caught here.
    const state = await api.accuse(investigationId, accusation);
    setAccusing(false);
    setGame(state);
    window.scrollTo({ top: 0 });
  }

  const closePanel = useCallback(() => setTalkingToId(null), []);
  const closeDialog = useCallback(() => setAccusing(false), []);

  if (loadError) {
    return <LoadErrorView error={loadError} />;
  }

  if (!game) {
    return (
      <div className="grid flex-1 place-items-center text-stone-500">
        <p className="flex items-center gap-3">
          <Spinner /> Opening the case file…
        </p>
      </div>
    );
  }

  if (game.status !== "ACTIVE") {
    return (
      <>
        <TopBar />
        <VerdictView game={game} />
      </>
    );
  }

  const talkingTo = game.suspects.find((s) => s.id === talkingToId) ?? null;
  const searchedCount = game.rooms.filter((r) => r.searched).length;

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "suspects", label: "Suspects", count: game.suspects.length },
    { id: "rooms", label: "Rooms", count: game.rooms.length },
    { id: "notebook", label: "Notebook", count: game.evidence.length },
  ];

  return (
    <>
      <TopBar>
        <span className="hidden text-sm text-stone-500 sm:inline">
          {game.evidence.length} clue{game.evidence.length === 1 ? "" : "s"} found
        </span>
        <button
          type="button"
          onClick={() => setAccusing(true)}
          className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-red-600/30 transition hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          ⚖️ Make accusation
        </button>
      </TopBar>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6">
        {/* Case file header */}
        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-stone-400">
            Case file · {game.case.venue}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{game.case.title}</h1>
          <p className="mt-3 max-w-3xl leading-7 text-stone-600">{game.case.summary}</p>

          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <Fact label="Victim" value={`${game.victim.name}, ${game.victim.occupation}`} />
            <Fact label="Body found" value={`${game.case.timeline.bodyFound}, ${game.case.bodyFoundIn}`} />
            <Fact label="Everyone's alibi" value={game.case.timeline.alibiWindow} />
            <Fact label="Rooms searched" value={`${searchedCount} of ${game.rooms.length}`} />
          </div>
        </section>

        {/* Tabs on small screens; three columns on large screens */}
        <nav className="sticky top-16 z-20 mt-6 flex gap-1 rounded-2xl border border-stone-200 bg-white/95 p-1 backdrop-blur lg:hidden">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-pressed={tab === t.id}
              className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
                tab === t.id ? "bg-indigo-600 text-white" : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              {t.label} <span className="opacity-70">({t.count})</span>
            </button>
          ))}
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.2fr_1fr]">
          <Column title="Suspects" hint="Question everyone" visible={tab === "suspects"}>
            <SuspectList
              suspects={game.suspects}
              conversations={game.conversations}
              onQuestion={setTalkingToId}
            />
          </Column>

          <Column title="Rooms" hint="Click a room to search it" visible={tab === "rooms"}>
            <RoomGrid
              rooms={game.rooms}
              crimeScene={game.case.bodyFoundIn}
              busyRoomId={busyRoomId}
              onSearch={handleSearch}
            />
          </Column>

          <Column
            title="Notebook"
            hint={`${game.evidence.length} clue${game.evidence.length === 1 ? "" : "s"}`}
            visible={tab === "notebook"}
          >
            <Notebook clues={game.evidence} newClueIds={newClueIds} />
          </Column>
        </div>
      </main>

      {talkingTo && (
        <InterrogationPanel
          suspect={talkingTo}
          victimName={game.victim.name}
          bodyFoundIn={game.case.bodyFoundIn}
          messages={game.conversations.filter((m) => m.characterId === talkingTo.id)}
          onAsk={handleAsk}
          onClose={closePanel}
        />
      )}

      {accusing && (
        <AccuseDialog
          suspects={game.suspects}
          motives={game.options.motives}
          methods={game.options.methods}
          cluesFound={game.evidence.length}
          onAccuse={handleAccuse}
          onClose={closeDialog}
        />
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-pop-in rounded-2xl px-5 py-3 text-sm font-medium shadow-lg ${
            toast.kind === "error"
              ? "bg-red-600 text-white"
              : toast.kind === "success"
                ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300"
                : "bg-stone-900 text-white"
          }`}
        >
          {toast.kind === "success" ? "🔍 " : toast.kind === "error" ? "⚠️ " : ""}
          {toast.text}
        </div>
      )}
    </>
  );
}

function TopBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="font-bold tracking-tight">
          🔍 AI Detective
        </Link>
        <div className="ml-auto flex items-center gap-4">{children}</div>
      </div>
    </header>
  );
}

function Column({
  title,
  hint,
  visible,
  children,
}: {
  title: string;
  hint: string;
  visible: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={visible ? "" : "hidden lg:block"}>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-xs text-stone-400">{hint}</p>
      </div>
      {children}
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1">
      <span className="text-stone-500">{label}:</span>{" "}
      <span className="font-medium text-stone-800">{value}</span>
    </span>
  );
}

function LoadErrorView({ error }: { error: ApiError }) {
  const notFound = error.status === 404 || error.status === 400;

  return (
    <div className="grid flex-1 place-items-center px-4">
      <div className="max-w-md text-center">
        <p className="text-4xl" aria-hidden="true">
          {notFound ? "🗂️" : "⚠️"}
        </p>
        <h1 className="mt-4 text-2xl font-bold">
          {notFound ? "Case not found" : "Couldn't open the case"}
        </h1>
        <p className="mt-2 text-stone-600">
          {notFound ? "This case file doesn't exist. Start a new one instead." : error.message}
        </p>
        <div className="mt-6 flex justify-center">
          <StartCaseButton />
        </div>
      </div>
    </div>
  );
}
