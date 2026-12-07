import Avatar from "./Avatar";
import type { ChatMessage, Person } from "@/lib/types";

export default function SuspectList({
  suspects,
  conversations,
  onQuestion,
}: {
  suspects: Person[];
  conversations: ChatMessage[];
  onQuestion: (suspectId: string) => void;
}) {
  return (
    <ul className="space-y-3">
      {suspects.map((suspect) => {
        const questionsAsked = conversations.filter(
          (m) => m.characterId === suspect.id && m.sender === "PLAYER"
        ).length;

        return (
          <li
            key={suspect.id}
            className="rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-stone-300 hover:shadow-sm"
          >
            <div className="flex items-start gap-3">
              <Avatar name={suspect.name} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{suspect.name}</p>
                <p className="text-sm text-stone-500">
                  {suspect.occupation}
                  {suspect.age ? ` · ${suspect.age}` : ""}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  {suspect.description?.split(". ").slice(1).join(". ")}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-stone-400">
                {questionsAsked === 0
                  ? "Not questioned yet"
                  : `${questionsAsked} question${questionsAsked > 1 ? "s" : ""} asked`}
              </span>
              <button
                type="button"
                onClick={() => onQuestion(suspect.id)}
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium transition hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                💬 Question
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
