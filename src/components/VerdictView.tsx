import Link from "next/link";
import StartCaseButton from "./StartCaseButton";
import type { GameState } from "@/lib/types";

// Shown after the accusation: stamp, score, your answer vs. the truth,
// and how the clues fit together.
export default function VerdictView({ game }: { game: GameState }) {
  const result = game.result!;
  const labelOf = (list: { value: string; label: string }[], value: string) =>
    list.find((o) => o.value === value)?.label ?? value;

  const rows = [
    {
      part: "Killer",
      yours: result.accused.name ?? "—",
      truth: result.truth.murdererName,
      correct: result.accused.correctMurderer,
    },
    {
      part: "Motive",
      yours: labelOf(game.options.motives, result.accused.motive),
      truth: result.truth.motiveLabel,
      correct: result.accused.correctMotive,
    },
    {
      part: "Method",
      yours: labelOf(game.options.methods, result.accused.method),
      truth: result.truth.methodLabel,
      correct: result.accused.correctMethod,
    },
  ];

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <div className="animate-pop-in rounded-3xl border border-stone-200 bg-white p-6 shadow-xl shadow-stone-200/60 sm:p-10">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-stone-400">
          {game.case.title} · Case closed
        </p>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <p
            className={`animate-stamp rounded-xl border-4 px-5 py-2 font-mono text-3xl font-black uppercase tracking-widest sm:text-4xl ${
              result.solved ? "border-emerald-600 text-emerald-600" : "border-red-600 text-red-600"
            }`}
          >
            {result.solved ? "Case solved" : "Case failed"}
          </p>

          <div className="text-center sm:text-right">
            <p className="text-5xl font-bold tabular-nums">
              {result.score}
              <span className="text-2xl text-stone-400">/100</span>
            </p>
            <p className="text-sm text-stone-500">points</p>
          </div>
        </div>

        <p className="mt-6 text-stone-600">
          {result.solved
            ? `Well done, detective. ${result.truth.murdererName} killed ${game.victim.name}.`
            : `${result.accused.name} was innocent. The real killer was ${result.truth.murdererName}.`}
        </p>

        <div className="mt-8 overflow-hidden rounded-2xl border border-stone-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-stone-500">
              <tr>
                <th className="px-4 py-3 font-medium"></th>
                <th className="px-4 py-3 font-medium">Your answer</th>
                <th className="px-4 py-3 font-medium">The truth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {rows.map((row) => (
                <tr key={row.part}>
                  <th className="px-4 py-3 font-medium">{row.part}</th>
                  <td className={`px-4 py-3 ${row.correct ? "text-emerald-700" : "text-red-600"}`}>
                    {row.correct ? "✓" : "✗"} {row.yours}
                  </td>
                  <td className="px-4 py-3 font-medium">{row.truth}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-10 text-lg font-semibold">How it happened</h2>
        <ol className="mt-4 space-y-3">
          {result.explanation.map((line, index) => (
            <li key={line} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                {index + 1}
              </span>
              <p className="text-stone-700">{line}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col gap-3 border-t border-stone-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="text-sm font-medium text-stone-500 hover:text-stone-900">
            ← Back to home
          </Link>
          <StartCaseButton label="Play another case" />
        </div>
      </div>
    </main>
  );
}
