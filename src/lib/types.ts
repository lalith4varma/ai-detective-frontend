// TypeScript types that match exactly what the backend API sends.
// If the API changes shape, TypeScript points to every place that breaks.

export type GameStatus = "ACTIVE" | "SOLVED" | "FAILED";

export interface Person {
  id: string;
  name: string;
  age: number | null;
  occupation: string | null;
  description: string | null;
}

export interface Room {
  id: string;
  name: string;
  description: string | null;
  searched: boolean;
}

export interface Clue {
  id: string;
  name: string;
  description: string;
  type: string; // "PHYSICAL" | "DOCUMENT" | "PHOTO"
  roomId: string;
  roomName: string | null;
  discoveredAt: string;
}

export interface ChatMessage {
  id: string;
  characterId: string;
  sender: "PLAYER" | "CHARACTER";
  message: string;
  createdAt: string;
}

export interface Option {
  value: string;
  label: string;
}

export interface GameResult {
  solved: boolean;
  score: number;
  accused: {
    characterId: string;
    name: string | null;
    motive: string;
    method: string;
    correctMurderer: boolean;
    correctMotive: boolean;
    correctMethod: boolean;
  };
  truth: {
    murdererId: string;
    murdererName: string;
    motive: string;
    motiveLabel: string;
    method: string;
    methodLabel: string;
    crimeRoom: string;
  };
  explanation: string[];
}

export interface GameState {
  id: string;
  status: GameStatus;
  startedAt: string;
  completedAt: string | null;
  case: {
    title: string;
    summary: string;
    venue: string;
    bodyFoundIn: string;
    timeline: {
      bodyFound: string;
      alibiWindow: string;
    };
  };
  victim: Person;
  suspects: Person[];
  rooms: Room[];
  evidence: Clue[];
  conversations: ChatMessage[];
  options: {
    motives: Option[];
    methods: Option[];
  };
  result: GameResult | null;
}

export interface SearchResult {
  room: string;
  newClueIds: string[];
  message: string;
  state: GameState;
}

export interface InterrogateResult {
  reply: { characterId: string; message: string };
  state: GameState;
}

export interface Accusation {
  characterId: string;
  motive: string;
  method: string;
}
