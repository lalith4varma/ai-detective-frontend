import type { Clue } from "@/lib/types";

const TYPE_ICONS: Record<string, string> = {
  PHYSICAL: "🔍",
  DOCUMENT: "📄",
  PHOTO: "📷",
};

// The player's evidence notebook. Newest clues first; clues from the
// last search are highlighted in amber.
export default function Notebook({
  clues,
  newClueIds,
}: {
  clues: Clue[];
  newClueIds: Set<string>;
}) {
  if (clues.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 p-8 text-center">
        <p className="text-3xl" aria-hidden="true">
          📓
        </p>
        <p className="mt-2 font-medium">Your notebook is empty</p>
        <p className="mt-1 text-sm text-stone-500">Search the rooms to find clues.</p>
      </div>
    );
  }

  const newestFirst = [...clues].reverse();

  return (
    <ul className="space-y-3">
      {newestFirst.map((clue) => {
        const isNew = newClueIds.has(clue.id);

        return (
          <li
            key={clue.id}
            className={`animate-pop-in rounded-2xl border p-4 ${
              isNew ? "border-amber-300 bg-amber-50" : "border-stone-200 bg-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <span aria-hidden="true">{TYPE_ICONS[clue.type] ?? "🔍"}</span>
              <p className="font-semibold">{clue.name}</p>
              {isNew && (
                <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                  New
                </span>
              )}
              <span className="ml-auto shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                {clue.roomName}
              </span>
            </div>
            <p className="mt-2 font-mono text-[13px] leading-6 text-stone-700">
              {clue.description}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
