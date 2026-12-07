"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";

// Starts a new game on the server, then opens its page.
export default function StartCaseButton({
  size = "normal",
  label = "Start a new case",
}: {
  size?: "normal" | "large";
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setLoading(true);
    setError(null);

    try {
      const game = await api.startInvestigation();
      router.push(`/case/${game.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  const sizes = {
    normal: "px-5 py-2.5 text-sm",
    large: "px-7 py-3.5 text-base",
  };

  return (
    <div>
      <button
        type="button"
        onClick={start}
        disabled={loading}
        className={`inline-flex items-center gap-2 rounded-xl bg-indigo-600 font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-70 ${sizes[size]}`}
      >
        {loading ? (
          <>
            <Spinner /> Preparing the case…
          </>
        ) : (
          <>{label} →</>
        )}
      </button>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  );
}
