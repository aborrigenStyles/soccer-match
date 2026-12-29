export type Lang = "es" | "en";
export type Pos = "POR" | "DEF" | "MED" | "DEL";
export type Level = 1 | 2 | 3;
export type Size = 5 | 7 | 8 | 11;
export type Pattern = "liso" | "rayas" | "aros" | "banda" | "mitades";
export type Moment = "manana" | "tarde" | "noche" | "finde";

export type Shirt = { base: string; trim: string; pattern: Pattern; number: number };

export type Profile = {
  uid: string;
  name: string;
  city: string;
  /** Fecha AAAA-MM-DD hasta la que está de visita; null si vive allí. */
  visitingUntil: string | null;
  from: string;
  pos: Pos;
  level: Level;
  langs: string[];
  moments: Moment[];
  bio: string;
  /** Seis atributos, en el orden de ATTRS. Los perfiles antiguos no lo tienen: usa statsOf(). */
  stats?: number[];
  shirt: Shirt;
  /** Aparece en la baraja de jugadores. */
  visible: boolean;
  adult: true;
};

export type Spot = { slot: number; name: string; shirt: Shirt };

export type Match = {
  id: string;
  city: string;
  venue: string;
  address: string;
  /** Hora local de la ciudad, AAAA-MM-DDTHH:mm. Se compara siempre con cityNow(). */
  start: string;
  minutes: number;
  size: Size;
  level: Level;
  price: number;
  langs: string[];
  ball: boolean;
  bibs: boolean;
  note: string;
  organizer: { uid: string; name: string; shirt: Shirt };
  spots: Record<string, Spot>;
  /** Sitios que el organizador ocupa con gente que ya tiene. */
  guestSlots: number[];
  taken: number[];
  playerIds: string[];
  status: "open" | "cancelled";
};

export type NewMatch = Omit<Match, "id" | "organizer" | "spots" | "taken" | "playerIds" | "status"> & { mySlot: number };

export type Chat = {
  id: string;
  members: string[];
  people: Record<string, { name: string; shirt: Shirt }>;
  lastText: string;
  lastFrom: string;
  lastAt: number;
  closed: boolean;
};

export type Message = { id: string; from: string; name: string; text: string; matchId: string | null; at: number };

/** Los partidos y las conversaciones privadas comparten el mismo chat. */
export type Thread = { kind: "matches" | "chats"; id: string };
