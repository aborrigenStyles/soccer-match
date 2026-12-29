import { slotsFor } from "../football";
import { DEFAULT_STATS } from "../ratings";
import { addDays, cityNow } from "../time";
import type { Level, Match, Pattern, Pos, Profile, Shirt, Size } from "../types";

/** Jugadores y partidos inventados. Los usan el modo demo y scripts/seed.ts. */
const sh = (base: string, trim: string, pattern: Pattern, number: number): Shirt => ({ base, trim, pattern, number });
type Seed = [string, string, Pos, Level, string[], number | null, string, Shirt];
const PEOPLE: Seed[] = [
  ["Marta", "Zaragoza", "MED", 2, ["es", "en"], null, "Juego los martes desde hace años. Siempre nos falta alguien a última hora.", sh("#d8322a", "#ffffff", "banda", 8)],
  ["Tom", "Leeds", "DEF", 1, ["en"], 4, "Una semana de vacaciones y me he traído las botas.", sh("#f4c21f", "#1f4fbf", "liso", 5)],
  ["Diego", "Rosario", "DEL", 3, ["es"], null, "Prometo pasarla. Casi siempre.", sh("#ffffff", "#7fc4e8", "aros", 9)],
  ["Aïcha", "Lyon", "MED", 2, ["fr", "en", "es"], 9, "De Erasmus, buscando grupo fijo para los jueves.", sh("#8b6ccf", "#ffffff", "mitades", 14)],
  ["Luca", "Bolonia", "POR", 2, ["it", "en"], 3, "Portero de verdad, con guantes propios.", sh("#1c1c22", "#ffffff", "liso", 1)],
  ["Nuria", "Girona", "DEF", 1, ["es", "en"], null, "Vuelvo a jugar después de mucho tiempo. Partidos tranquilos.", sh("#12382b", "#f4c21f", "banda", 3)],
  ["Jonas", "Hamburgo", "MED", 3, ["de", "en"], 6, "Viajo por trabajo y juego en cada ciudad que piso.", sh("#1c1c22", "#ffffff", "aros", 6)],
  ["Camilo", "Pereira", "DEL", 2, ["es"], null, "Llego en bici, traigo balón y conozco casi todas las pistas.", sh("#f4c21f", "#d8322a", "mitades", 11)],
  ["Inês", "Braga", "DEF", 2, ["pt", "es", "en"], 5, "Lateral zurda. Después del partido, algo de comer.", sh("#6f2647", "#7fc4e8", "rayas", 23)],
  ["Yusuf", "Rotterdam", "MED", 2, ["nl", "en", "ar"], 2, "Solo hasta el fin de semana, me apunto a lo que haya.", sh("#1f4fbf", "#ffffff", "liso", 20)],
  ["Bea", "Vigo", "POR", 1, ["es"], null, "Me pongo de portera si nadie quiere.", sh("#7fc4e8", "#6f2647", "liso", 13)],
  ["Sam", "Toronto", "DEL", 1, ["en", "fr"], 7, "Más ganas que técnica.", sh("#ffffff", "#d8322a", "mitades", 7)],
];

/** Mueve unos puntos entre dos atributos para que no haya dos cartas iguales. */
const vary = (pos: Pos, i: number) => {
  const s = [...DEFAULT_STATS[pos]];
  const up = i % 6, down = (i + 2) % 6;
  const n = Math.min(3 + (i % 5), 95 - s[up], s[down] - 40);
  s[up] += n; s[down] -= n;
  return s;
};

export const seedPlayers = (city: string): Profile[] =>
  PEOPLE.map(([name, from, pos, level, langs, stay, bio, shirt], i) => ({
    uid: `demo-${city}-${i}`, name, from, pos, level, langs, bio, shirt, city, visible: true, adult: true, stats: vary(pos, i),
    visitingUntil: stay === null ? null : addDays(cityNow(city), stay),
    moments: i % 2 ? ["tarde", "noche"] : ["noche", "finde"],
  }));

// [días desde hoy, hora, sede, tamaño, nivel, precio en euros, huecos, organizador, nota]
type MSeed = [number, string, string, Size, Level, number, number[], number, string];
const MATCHES: MSeed[] = [
  [0, "22:00", "Pista cubierta del Mercado", 5, 1, 4, [0, 8], 0, "Zapatilla de suela lisa, es parqué."],
  [1, "19:30", "Campo municipal del Río", 7, 2, 5, [7, 9, 13], 7, "Nos vemos diez minutos antes en la entrada."],
  [1, "20:30", "Polideportivo Norte", 5, 2, 3.5, [4], 4, "Falta un delantero y arrancamos."],
  [2, "18:00", "Pista del parque", 5, 1, 0, [0, 3, 4, 7, 9], 5, "Partido mixto y sin prisas. Hay fuente en la pista."],
  [3, "21:00", "Campo de la Universidad", 11, 3, 6, [0, 5, 13, 21], 2, "Césped artificial, tacos cortos."],
  [4, "11:00", "Campo municipal del Río", 8, 2, 5, [6, 8, 12], 8, "Partido de mañana y luego almuerzo."],
];

export const seedMatches = (city: string): Match[] => {
  const today = cityNow(city).slice(0, 10);
  const people = seedPlayers(city);
  return MATCHES.map(([d, time, venue, size, level, price, gaps, org, note], i) => {
    const day = addDays(today, d);
    const filled = slotsFor(size).filter((s) => !gaps.includes(s.slot)).map((s) => s.slot);
    const order = people.map((_, k) => people[(org + k) % people.length]);
    const spots: Match["spots"] = {};
    order.slice(0, filled.length).forEach((p, k) => { spots[p.uid] = { slot: filled[k], name: p.name, shirt: p.shirt }; });
    const o = people[org];
    return {
      id: `demo-${city}-${day}-${i}`, city, venue, address: "", start: `${day}T${time}`, minutes: size === 5 ? 60 : 90, size, level,
      price, langs: ["es", "en"], ball: true, bibs: i % 2 === 1, note, organizer: { uid: o.uid, name: o.name, shirt: o.shirt },
      spots, guestSlots: filled.slice(order.length), taken: filled, playerIds: Object.keys(spots), status: "open",
    };
  });
};

/** Dos de cada tres jugadores inventados quieren jugar con cualquiera. */
export const likesBack = (uid: string) => Number(uid.split("-").pop()) % 3 !== 2;
