import { cityNow } from "../time";
import type { Chat, Match, Message, Profile, Thread } from "../types";
import { likesBack, seedMatches, seedPlayers } from "./seed-data";
import { AppError, chatId, type Backend } from "./types";

/** Todo lo de este archivo es inventado y vive en localStorage. */
const KEY = "rondo-demo-1";

type State = {
  signedIn: boolean; profile: Profile | null; matches: Match[]; swipes: Record<string, boolean>;
  chats: Chat[]; messages: Record<string, Message[]>; blocked: string[];
};
const empty = (): State => ({ signedIn: false, profile: null, matches: [], swipes: {}, chats: [], messages: {}, blocked: [] });

export function demoBackend(): Backend {
  let s: State;
  try { s = { ...empty(), ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { s = empty(); }
  const subs = new Set<() => void>();
  const commit = (next: Partial<State>) => {
    s = { ...s, ...next };
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sin almacenamiento, la demo dura lo que la pestaña */ }
    subs.forEach((f) => f());
  };
  const watch = <T>(pick: () => T, cb: (v: T) => void) => {
    const f = () => cb(pick());
    subs.add(f);
    queueMicrotask(() => subs.has(f) && f());
    return () => { subs.delete(f); };
  };
  const seed = (city: string) => {
    const fresh = seedMatches(city).filter((m) => !s.matches.some((x) => x.id === m.id));
    if (fresh.length) commit({ matches: [...s.matches, ...fresh] });
  };
  const patch = (id: string, f: (m: Match) => Match) => commit({ matches: s.matches.map((m) => (m.id === id ? f(m) : m)) });
  const key = (t: Thread) => `${t.kind}/${t.id}`;
  const push = (t: Thread, m: Omit<Message, "id" | "at">) => {
    const msg = { ...m, id: crypto.randomUUID(), at: Date.now() };
    commit({
      messages: { ...s.messages, [key(t)]: [...(s.messages[key(t)] ?? []), msg] },
      chats: s.chats.map((c) => (t.kind === "chats" && c.id === t.id ? { ...c, lastText: msg.text, lastFrom: msg.from, lastAt: msg.at } : c)),
    });
  };

  return {
    demo: true,
    watchSession: (cb) => watch(() => (s.signedIn ? "me" : null), cb),
    signIn: async () => commit({ signedIn: true }),
    // La demo no tiene cuentas: cualquier entrada vale y no se guarda ningún dato.
    signInEmail: async () => commit({ signedIn: true }),
    signUpEmail: async () => commit({ signedIn: true }),
    resetPassword: async () => {},
    signOut: async () => commit(empty()),
    watchProfile: (_, cb) => watch(() => s.profile, cb),
    saveProfile: async (p) => commit({ profile: p }),

    watchMatches: (city, cb) => {
      seed(city);
      return watch(() => s.matches.filter((m) => m.city === city && m.status === "open" && m.start > cityNow(city)).sort((a, b) => a.start.localeCompare(b.start)), cb);
    },
    watchMyMatches: (uid, cb) => watch(() => s.matches.filter((m) => m.playerIds.includes(uid)), cb),
    watchMatch: (id, cb) => watch(() => s.matches.find((m) => m.id === id) ?? null, cb),
    createMatch: async (me, { mySlot, ...m }) => {
      const id = crypto.randomUUID();
      const match: Match = {
        ...m, id, status: "open", organizer: { uid: me.uid, name: me.name, shirt: me.shirt }, playerIds: [me.uid],
        spots: { [me.uid]: { slot: mySlot, name: me.name, shirt: me.shirt } }, taken: [mySlot, ...m.guestSlots],
      };
      commit({ matches: [...s.matches, match] });
      return id;
    },
    joinMatch: async (me, id, slot) => {
      const m = s.matches.find((x) => x.id === id);
      if (!m || m.status !== "open") throw new AppError("closed");
      if (m.taken.includes(slot)) throw new AppError("taken");
      if (m.playerIds.includes(me.uid)) return;
      patch(id, (x) => ({
        ...x, taken: [...x.taken, slot], playerIds: [...x.playerIds, me.uid],
        spots: { ...x.spots, [me.uid]: { slot, name: me.name, shirt: me.shirt } },
      }));
    },
    leaveMatch: async (uid, id) => patch(id, (m) => {
      const { [uid]: mine, ...spots } = m.spots;
      return mine ? { ...m, spots, taken: m.taken.filter((t) => t !== mine.slot), playerIds: m.playerIds.filter((p) => p !== uid) } : m;
    }),
    cancelMatch: async (id) => patch(id, (m) => ({ ...m, status: "cancelled" })),

    watchPlayers: (city, cb) => watch(() => seedPlayers(city), cb),
    watchSwipes: (_, cb) => watch(() => s.swipes, cb),
    swipe: async (me, other, like) => {
      commit({ swipes: { ...s.swipes, [other.uid]: like } });
      // En la demo, dos de cada tres jugadores ya querían jugar contigo.
      if (!like || !likesBack(other.uid)) return null;
      const id = chatId(me.uid, other.uid);
      const mini = (p: Profile) => ({ name: p.name, shirt: p.shirt });
      if (!s.chats.some((c) => c.id === id))
        commit({ chats: [...s.chats, { id, members: [me.uid, other.uid], people: { [me.uid]: mini(me), [other.uid]: mini(other) }, lastText: "", lastFrom: "", lastAt: Date.now(), closed: false }] });
      return id;
    },
    resetPasses: async () => commit({ swipes: Object.fromEntries(Object.entries(s.swipes).filter(([, v]) => v)) }),

    watchChats: (_, cb) => watch(() => [...s.chats].sort((a, b) => b.lastAt - a.lastAt), cb),
    watchMessages: (t, cb) => watch(() => s.messages[key(t)] ?? [], cb),
    send: async (me, t, text, matchId) => push(t, { from: me.uid, name: me.name, text, matchId: matchId ?? null }),

    watchBlocked: (_, cb) => watch(() => s.blocked, cb),
    block: async (uid, other) => commit({
      blocked: [...new Set([...s.blocked, other])],
      chats: s.chats.map((c) => (c.id === chatId(uid, other) ? { ...c, closed: true } : c)),
    }),
    report: async () => {},
  };
}
