"use client";
import { slotsFor } from "@/lib/football";
import type { Match, Shirt } from "@/lib/types";
import { Pitch } from "./pitch";
import { useApp } from "./provider";

const s = (base: string, trim: string, pattern: Shirt["pattern"], number: number): Shirt => ({ base, trim, pattern, number });
const crew: [string, Shirt][] = [
  ["Marta", s("#d8322a", "#ffffff", "banda", 8)], ["Tom", s("#f4c21f", "#1f4fbf", "liso", 5)], ["Aïcha", s("#8b6ccf", "#ffffff", "mitades", 14)],
  ["Diego", s("#ffffff", "#7fc4e8", "aros", 9)], ["Luca", s("#1c1c22", "#ffffff", "liso", 1)], ["Inês", s("#6f2647", "#7fc4e8", "rayas", 23)],
  ["Jonas", s("#1f4fbf", "#ffffff", "liso", 6)], ["Nuria", s("#12382b", "#f4c21f", "banda", 3)], ["Camilo", s("#7fc4e8", "#6f2647", "mitades", 11)],
];
const GAP = 4;
const spots: Match["spots"] = Object.fromEntries(
  slotsFor(5).filter((x) => x.slot !== GAP).map((x, i) => [String(i), { slot: x.slot, name: crew[i][0], shirt: crew[i][1] }]));

export function LangSwitch() {
  const { lang, setLang } = useApp();
  return (
    <div className="lang" role="group" aria-label="Idioma / Language">
      {(["es", "en"] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === "es" ? "Español" : "English"}</button>
      ))}
    </div>
  );
}

export function Landing() {
  const { t, api, run } = useApp();
  const enter = () => run(() => api.signIn());
  return (
    <main className="landing">
      <header><span className="logo">Rondo</span><LangSwitch /></header>
      <section>
        <h1>{t("Te falta un partido. A ellos les faltas tú.", "You need a match. They need one more.")}</h1>
        <p>{t(
          "Busca quién juega hoy en la ciudad en la que estás, coge un sitio libre y preséntate con las botas. Sirve igual si llevas años aquí o si aterrizaste ayer.",
          "See who is playing today in the city you're in, take an open spot and turn up with your boots. It works whether you've lived here for years or landed yesterday.")}</p>
        <button className="btn big" onClick={enter}>
          {api.demo ? t("Probar la demo", "Try the demo") : t("Entrar con Google", "Sign in with Google")}
        </button>
        <p className="fine">{t("Para mayores de 18. Aquí se viene a jugar, no a ligar.", "Over 18s only. This is for football, not dating.")}</p>
      </section>
      <div className="landing-pitch"><Pitch size={5} spots={spots} onPick={enter} /></div>
    </main>
  );
}
