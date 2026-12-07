import type {
  Accusation,
  GameState,
  InterrogateResult,
  SearchResult,
} from "./types";

// NEXT_PUBLIC_ variables are copied into the browser bundle at build time.
// Locally this comes from .env.local; in production from the hosting settings.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

// An error with the HTTP status, so the UI can react differently
// (e.g. 404 = "case not found" page, others = a short error message).
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Every API call goes through here: same headers, same error handling.
// Our backend always answers { success, data } or { success: false, error: { message } }.
async function request<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Is the backend running?");
  }

  const json = await response.json().catch(() => null);

  if (!response.ok || !json?.success) {
    throw new ApiError(
      response.status,
      json?.error?.message ?? "Something went wrong. Please try again."
    );
  }

  return json.data as T;
}

export const api = {
  startInvestigation: () => request<GameState>("/investigations", {}),

  getInvestigation: (id: string) => request<GameState>(`/investigations/${id}`),

  searchRoom: (id: string, locationId: string) =>
    request<SearchResult>(`/investigations/${id}/search`, { locationId }),

  interrogate: (id: string, characterId: string, question: string) =>
    request<InterrogateResult>(`/investigations/${id}/interrogate`, {
      characterId,
      question,
    }),

  accuse: (id: string, accusation: Accusation) =>
    request<GameState>(`/investigations/${id}/accuse`, accusation),
};

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}
