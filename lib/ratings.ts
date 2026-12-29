import type { Lang, Level, Pos } from "./types";

/** El nivel que marca cada uno decide el acabado de su carta. */
export const FINISH: Record<Level, string> = { 1: "bronze", 2: "silver", 3: "gold" };
export const SHORT_POS: Record<Pos, Record<Lang, string>> = {
  POR: { es: "POR", en: "GK" }, DEF: { es: "DEF", en: "DEF" }, MED: { es: "MED", en: "MID" }, DEL: { es: "DEL", en: "FWD" },
};
