import type { Chat, Match, Message, NewMatch, Profile, Thread } from "../types";

export type Unsub = () => void;

/** Errores que la interfaz sabe explicar; el resto se trata como fallo de conexión. */
export type ErrorCode = "taken" | "closed" | "popup" | "credentials" | "exists" | "weak" | "email" | "many" | "disabled" | "domain" | "denied";
export class AppError extends Error {
  constructor(public code: ErrorCode) { super(code); }
}

export interface Backend {
  demo: boolean;
  watchSession(cb: (uid: string | null) => void): Unsub;
  signIn(): Promise<void>;
  signInEmail(email: string, password: string): Promise<void>;
  signUpEmail(email: string, password: string): Promise<void>;
  resetPassword(email: string): Promise<void>;
  signOut(): Promise<void>;
  watchProfile(uid: string, cb: (p: Profile | null) => void): Unsub;
  saveProfile(p: Profile): Promise<void>;

  watchMatches(city: string, cb: (m: Match[]) => void): Unsub;
  watchMyMatches(uid: string, cb: (m: Match[]) => void): Unsub;
  watchMatch(id: string, cb: (m: Match | null) => void): Unsub;
  createMatch(me: Profile, m: NewMatch): Promise<string>;
  joinMatch(me: Profile, id: string, slot: number): Promise<void>;
  leaveMatch(uid: string, id: string): Promise<void>;
  cancelMatch(id: string): Promise<void>;

  watchPlayers(city: string, cb: (p: Profile[]) => void): Unsub;
  /** uid -> true si quiero jugar con esa persona, false si pasé. */
  watchSwipes(uid: string, cb: (s: Record<string, boolean>) => void): Unsub;
  /** Devuelve el chat si la otra persona también quería jugar. */
  swipe(me: Profile, other: Profile, like: boolean): Promise<string | null>;
  resetPasses(uid: string): Promise<void>;

  watchChats(uid: string, cb: (c: Chat[]) => void): Unsub;
  watchMessages(t: Thread, cb: (m: Message[]) => void): Unsub;
  send(me: Profile, t: Thread, text: string, matchId?: string): Promise<void>;

  watchBlocked(uid: string, cb: (ids: string[]) => void): Unsub;
  block(uid: string, other: string): Promise<void>;
  report(uid: string, other: string, reason: string): Promise<void>;
}

export const chatId = (a: string, b: string) => [a, b].sort().join("_");
