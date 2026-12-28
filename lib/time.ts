import { cityById } from "./cities";
import type { Lang } from "./types";

/** Hora actual en la ciudad del partido. El móvil de un turista puede seguir en otra zona horaria. */
export const cityNow = (city: string) =>
  new Date().toLocaleString("sv-SE", { timeZone: cityById(city).tz }).replace(" ", "T").slice(0, 16);

export function addDays(date: string, n: number) {
  const d = new Date(date.slice(0, 10) + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const weekday = (date: string) => new Date(date.slice(0, 10) + "T00:00:00Z").getUTCDay();

const locale = (l: Lang) => (l === "es" ? "es-ES" : "en-GB");
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function dayLabel(start: string, city: string, lang: Lang) {
  const today = cityNow(city).slice(0, 10);
  const day = start.slice(0, 10);
  if (day === today) return lang === "es" ? "Hoy" : "Today";
  if (day === addDays(today, 1)) return lang === "es" ? "Mañana" : "Tomorrow";
  return cap(new Date(day + "T00:00:00Z").toLocaleDateString(locale(lang), {
    weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
  }));
}

export const shortDate = (day: string, lang: Lang) =>
  new Date(day + "T00:00:00Z").toLocaleDateString(locale(lang), { day: "numeric", month: "short", timeZone: "UTC" });

export const chatTime = (at: number, lang: Lang) => {
  const d = new Date(at);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString(locale(lang), { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString(locale(lang), { day: "numeric", month: "short" });
};

export const money = (n: number, city: string, lang: Lang) =>
  n === 0 ? (lang === "es" ? "Gratis" : "Free")
    : new Intl.NumberFormat(locale(lang), { style: "currency", currency: cityById(city).cur, maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
