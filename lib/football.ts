import type { Lang, Level, Match, Moment, Pattern, Pos, Shirt, Size } from "./types";

type L = Record<Lang, string>;
export const POS: Record<Pos, L> = {
  POR: { es: "Portero", en: "Goalkeeper" }, DEF: { es: "Defensa", en: "Defender" },
  MED: { es: "Medio", en: "Midfielder" }, DEL: { es: "Delantero", en: "Forward" },
};
export const LEVEL: Record<Level, L> = {
  1: { es: "Por diversión", en: "Just for fun" }, 2: { es: "Juego a menudo", en: "Plays often" },
  3: { es: "He competido", en: "Competitive" },
};
export const MATCH_LEVEL: Record<Level, L> = {
  1: { es: "Tranquilo", en: "Relaxed" }, 2: { es: "Nivel medio", en: "Intermediate" }, 3: { es: "Competitivo", en: "Competitive" },
};
export const MOMENT: Record<Moment, L> = {
  manana: { es: "Mañanas", en: "Mornings" }, tarde: { es: "Tardes", en: "Afternoons" },
  noche: { es: "Noches", en: "Evenings" }, finde: { es: "Fines de semana", en: "Weekends" },
};
export const LANGS: Record<string, string> = {
  es: "Español", en: "English", fr: "Français", it: "Italiano", pt: "Português", de: "Deutsch", nl: "Nederlands", ar: "العربية",
};
export const SIZES: Size[] = [5, 7, 8, 11];

const KITS: [string, string, Pattern][] = [
  ["#7fc4e8", "#ffffff", "rayas"], ["#d8322a", "#ffffff", "banda"], ["#1f4fbf", "#ffffff", "liso"], ["#f4c21f", "#1f4fbf", "mitades"],
  ["#6f2647", "#7fc4e8", "rayas"], ["#ffffff", "#d8322a", "aros"], ["#8b6ccf", "#ffffff", "mitades"], ["#12382b", "#f4c21f", "banda"],
];
/** A cada cuenta le toca siempre la misma camiseta. */
export function shirtFor(uid: string, number = 10): Shirt {
  const h = [...uid].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const [base, trim, pattern] = KITS[h % KITS.length];
  return { base, trim, pattern, number };
}

/** Jugadores por línea, de la portería hacia el medio campo. */
const ROWS: Record<Size, [Pos, number][]> = {
  5: [["POR", 1], ["DEF", 2], ["DEL", 2]],
  7: [["POR", 1], ["DEF", 3], ["MED", 2], ["DEL", 1]],
  8: [["POR", 1], ["DEF", 3], ["MED", 3], ["DEL", 1]],
  11: [["POR", 1], ["DEF", 4], ["MED", 4], ["DEL", 2]],
};

export type Slot = { slot: number; pos: Pos; team: 0 | 1; x: number; y: number };

/** Coordenadas en % sobre un campo vertical. El equipo 0 ataca hacia abajo; el 1 es su espejo. */
export function slotsFor(size: Size): Slot[] {
  const rows = ROWS[size];
  const half: Slot[] = [];
  rows.forEach(([pos, n], r) => {
    const y = 6 + (r * 36.5) / (rows.length - 1);
    for (let i = 0; i < n; i++) half.push({ slot: half.length, pos, team: 0, x: ((i + 0.5) * 100) / n, y });
  });
  return [...half, ...half.map((s): Slot => ({ ...s, slot: s.slot + size, team: 1, x: 100 - s.x, y: 100 - s.y }))];
}

export const missing = (m: Match) => m.size * 2 - m.taken.length;
export const freeSlots = (m: Match) => slotsFor(m.size).filter((s) => !m.taken.includes(s.slot));

/** Reparte a los amigos del organizador entre los dos equipos para que quede igualado. */
export function guestFill(size: Size, mySlot: number, guests: number) {
  const out: number[] = [];
  const mine = mySlot < size ? 0 : 1;
  const count = [0, 0];
  count[mine] = 1;
  while (out.length < guests) {
    const team = count[1 - mine] < count[mine] ? 1 - mine : mine;
    let i = 1; // la portería se deja para el final: es lo que más se busca
    const free = (n: number) => { const s = team * size + n; return s !== mySlot && !out.includes(s); };
    while (i < size && !free(i)) i++;
    out.push(team * size + (i < size ? i : 0));
    count[team]++;
  }
  return out;
}
