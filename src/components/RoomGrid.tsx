import { Spinner } from "./StartCaseButton";
import type { Room } from "@/lib/types";

const ROOM_ICONS: Record<string, string> = {
  Lobby: "🛎️",
  "Dining Room": "🍽️",
  Kitchen: "🍳",
  Library: "📚",
  Lounge: "🛋️",
  Garden: "🌿",
};

export default function RoomGrid({
  rooms,
  crimeScene,
  busyRoomId,
  onSearch,
}: {
  rooms: Room[];
  crimeScene: string;
  busyRoomId: string | null;
  onSearch: (room: Room) => void;
}) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {rooms.map((room) => {
        const busy = busyRoomId === room.id;
        const isCrimeScene = room.name === crimeScene;

        return (
          <li key={room.id}>
            <button
              type="button"
              onClick={() => onSearch(room)}
              disabled={busyRoomId !== null}
              className={`group flex h-full w-full flex-col rounded-2xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:cursor-wait ${
                room.searched
                  ? "border-stone-200 bg-stone-50"
                  : "border-stone-200 bg-white hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-2xl" aria-hidden="true">
                  {ROOM_ICONS[room.name] ?? "🚪"}
                </span>
                {isCrimeScene && (
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-red-200">
                    Crime scene
                  </span>
                )}
              </div>

              <p className="mt-2 font-semibold">{room.name}</p>
              <p className="mt-1 line-clamp-2 text-sm text-stone-500">{room.description}</p>

              <p
                className={`mt-auto pt-3 text-sm font-medium ${
                  room.searched ? "text-emerald-700" : "text-indigo-600"
                }`}
              >
                {busy ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner /> Searching…
                  </span>
                ) : room.searched ? (
                  "✓ Searched"
                ) : (
                  <span className="group-hover:underline">Search this room →</span>
                )}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
