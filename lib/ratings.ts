import type { Lang, Level, Pos, Profile } from "./types";

/** Todos reparten los mismos puntos: la carta dice cómo juegas, no quién presume más. */
export const POINTS = 420;
export const MIN = 40;
export const MAX = 95;

type Attr = Record<Lang, [string, string]>;
const FIELD: Attr[] = [
  { es: ["RIT", "Ritmo"], en: ["SPD", "Speed"] }, { es: ["TIR", "Tiro"], en: ["SHO", "Shooting"] },
  { es: ["PAS", "Pase"], en: ["PAS", "Passing"] }, { es: ["REG", "Regate"], en: ["DRI", "Dribbling"] },
  { es: ["DEF", "Defensa"], en: ["DEF", "Defending"] }, { es: ["FIS", "Físico"], en: ["STR", "Strength"] },
];
const KEEPER: Attr[] = [
  { es: ["REF", "Reflejos"], en: ["REF", "Reflexes"] }, { es: ["MAN", "Manos"], en: ["HAN", "Handling"] },
  { es: ["SAQ", "Saque"], en: ["KIC", "Kicking"] }, { es: ["SAL", "Salidas"], en: ["RUS", "Rushing out"] },
  { es: ["COL", "Colocación"], en: ["POS", "Positioning"] }, { es: ["FIS", "Físico"], en: ["STR", "Strength"] },
];
export const attrsFor = (pos: Pos) => (pos === "POR" ? KEEPER : FIELD);

export const DEFAULT_STATS: Record<Pos, number[]> = {
  POR: [82, 80, 64, 66, 76, 52], DEF: [68, 50, 70, 62, 88, 82], MED: [70, 68, 84, 80, 58, 60], DEL: [84, 88, 62, 80, 40, 66],
};

/** Cuánto pesa cada atributo en la media según la posición. Cada fila suma 1. */
const WEIGHTS: Record<Pos, number[]> = {
  POR: [0.3, 0.3, 0.05, 0.1, 0.2, 0.05], DEF: [0.15, 0, 0.15, 0.05, 0.45, 0.2],
  MED: [0.1, 0.15, 0.35, 0.25, 0.05, 0.1], DEL: [0.25, 0.4, 0.05, 0.2, 0, 0.1],
};

export const statsOf = (p: Pick<Profile, "stats" | "pos">) => (p.stats?.length === 6 ? p.stats : DEFAULT_STATS[p.pos]);
export const overall = (p: Pick<Profile, "stats" | "pos">) => Math.round(statsOf(p).reduce((a, v, i) => a + v * WEIGHTS[p.pos][i], 0));
export const pointsLeft = (stats: number[]) => POINTS - stats.reduce((a, b) => a + b, 0);

/** Cambia un atributo sin pasarse nunca del total. */
export const setStat = (stats: number[], i: number, v: number) => {
  const cap = stats[i] + pointsLeft(stats);
  return stats.map((x, k) => (k === i ? Math.max(MIN, Math.min(MAX, v, cap)) : x));
};

/** El nivel que marca cada uno decide el acabado de su carta. */
export const FINISH: Record<Level, string> = { 1: "bronze", 2: "silver", 3: "gold" };
export const SHORT_POS: Record<Pos, Record<Lang, string>> = {
  POR: { es: "POR", en: "GK" }, DEF: { es: "DEF", en: "DEF" }, MED: { es: "MED", en: "MID" }, DEL: { es: "DEL", en: "FWD" },
};
