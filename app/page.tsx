"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Deck } from "@/components/deck";
import { CitySelect } from "@/components/fields";
import { MatchCard, MatchRow } from "@/components/match-bits";
import { PlayerCard } from "@/components/player-card";
import { useApp, useLocal } from "@/components/provider";
import { SafetyMenu } from "@/components/safety";
import { FutCard } from "@/components/fut-card";
import { cityById } from "@/lib/cities";
import { freeSlots, MATCH_LEVEL, missing, SIZES } from "@/lib/football";
import { addDays, cityNow, weekday } from "@/lib/time";
import type { Match, Profile } from "@/lib/types";

export default function Discover() {
  const { city, setCity, t, lang } = useApp();
  const [tab, setTab] = useState<"matches" | "players">("matches");
  return (
    <>
      <header className="discover-head">
        <h1>{t("Fútbol en", "Football in")} <CitySelect className="city" label={t("Ciudad", "City")} value={city} onChange={setCity} /></h1>
        <div className="tabs" role="group" aria-label={t("Qué buscas", "What you're looking for")}>
          <button aria-pressed={tab === "matches"} onClick={() => setTab("matches")}>{t("Partidos", "Matches")}</button>
          <button aria-pressed={tab === "players"} onClick={() => setTab("players")}>{t("Jugadores", "Players")}</button>
        </div>
      </header>
      {tab === "matches" ? <Matches key={city} name={cityById(city)[lang]} /> : <Players key={city} />}
    </>
  );
}

function Matches({ name }: { name: string }) {
  const { api, city, me, uid, t, lang, blocked } = useApp();
  const router = useRouter();
  const [all, setAll] = useState<Match[] | null>(null);
  const [passed, setPassed] = useLocal<string[]>("rondo-passed", []);
  const [day, setDay] = useState("");
  const [size, setSize] = useState("");
  const [level, setLevel] = useState("");
  const [myPos, setMyPos] = useState(false);
  useEffect(() => api.watchMatches(city, setAll), [api, city]);
  if (!all || !me) return null;

  const today = cityNow(city).slice(0, 10);
  const until = me.city === city ? me.visitingUntil : null;
  const list = all.filter((m) => {
    const d = m.start.slice(0, 10);
    return !blocked.includes(m.organizer.uid) && m.start > cityNow(city) && (!until || until < today || d <= until)
      && (!day || (day === "finde" ? [0, 6].includes(weekday(d)) : d === addDays(today, Number(day))))
      && (!size || m.size === Number(size)) && (!level || m.level === Number(level))
      && (!myPos || freeSlots(m).some((s) => s.pos === me.pos));
  });
  const deck = list.filter((m) => !m.playerIds.includes(uid!) && missing(m) > 0 && !passed.includes(m.id));
  const [top, next] = deck;
  const filtering = day || size || level || myPos;
  return (
    <div className="discover">
      <div className="filters">
        <select aria-label={t("Día", "Day")} value={day} onChange={(e) => setDay(e.target.value)}>
          <option value="">{t("Cualquier día", "Any day")}</option><option value="0">{t("Hoy", "Today")}</option>
          <option value="1">{t("Mañana", "Tomorrow")}</option><option value="finde">{t("Fin de semana", "Weekend")}</option>
        </select>
        <select aria-label={t("Formato", "Format")} value={size} onChange={(e) => setSize(e.target.value)}>
          <option value="">{t("Cualquier formato", "Any format")}</option>
          {SIZES.map((s) => <option key={s} value={s}>{t(`Fútbol ${s}`, `${s}-a-side`)}</option>)}
        </select>
        <select aria-label={t("Nivel", "Level")} value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">{t("Cualquier nivel", "Any level")}</option>
          {([1, 2, 3] as const).map((l) => <option key={l} value={l}>{MATCH_LEVEL[l][lang]}</option>)}
        </select>
        <button className="chip" aria-pressed={myPos} onClick={() => setMyPos(!myPos)}>{t("Con hueco en mi posición", "With my position open")}</button>
      </div>
      <section>
        {top ? (
          <Deck id={top.id} behind={next && <MatchCard m={next} />} noLabel={t("Paso", "Skip")} yesLabel={t("Elegir sitio", "Pick a spot")} yesDiscards={false}
            onNo={() => setPassed([...passed, top.id])} onYes={() => router.push(`/partidos/${top.id}`)}>
            <MatchCard m={top} />
          </Deck>
        ) : (
          <div className="empty">
            <h2>{list.length ? t("Ya los has visto todos", "You've seen them all") : filtering ? t("Nada con esos filtros", "Nothing with those filters") : t(`Aún no hay partidos en ${name}`, `No matches in ${name} yet`)}</h2>
            <p>{t("Monta tú uno: pones hora y pista, y la gente ocupa los huecos.", "Start one yourself: set a time and a pitch, and people fill the gaps.")}</p>
            <Link className="btn" href="/crear">{t("Crear partido", "Create match")}</Link>
            {list.some((m) => passed.includes(m.id)) && <button className="link" onClick={() => setPassed([])}>{t("Volver a ver los descartados", "Show skipped ones again")}</button>}
          </div>
        )}
      </section>
      {list.length > 0 && (
        <section className="all-matches">
          <h2>{t("Todos los partidos", "All matches")}</h2>
          {list.map((m) => <MatchRow key={m.id} m={m} />)}
        </section>
      )}
      <Link href="/perfil" className="my-card" aria-label={t("Editar tu carta", "Edit your card")}><FutCard p={me} /></Link>
    </div>
  );
}

function Players() {
  const { api, city, me, uid, t, swipes, blocked, run } = useApp();
  const router = useRouter();
  const [all, setAll] = useState<Profile[] | null>(null);
  const [met, setMet] = useState<{ p: Profile; chat: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => api.watchPlayers(city, setAll), [api, city]);
  useEffect(() => { if (met) dialog.current?.showModal(); }, [met]);
  if (!all || !me) return null;

  const today = cityNow(city).slice(0, 10);
  const deck = all.filter((p) => p.uid !== uid && !(p.uid in swipes) && !blocked.includes(p.uid) && (!p.visitingUntil || p.visitingUntil >= today));
  const [top, next] = deck;
  const decide = (p: Profile, like: boolean) => run(async () => {
    const chat = await api.swipe(me, p, like);
    if (chat) setMet({ p, chat });
  });
  return (
    <div className="players">
      {top ? (
        <>
          <Deck id={top.uid} behind={next && <PlayerCard p={next} />} noLabel={t("Paso", "Skip")} yesLabel={t("Quiero jugar", "Let's play")}
            onNo={() => decide(top, false)} onYes={() => decide(top, true)}>
            <PlayerCard p={top} />
          </Deck>
          <SafetyMenu key={top.uid} uid={top.uid} name={top.name} />
        </>
      ) : (
        <div className="empty">
          <h2>{t("No quedan jugadores por ver", "No more players to see")}</h2>
          <p>{t("Cuando alguien llegue a la ciudad aparecerá aquí. Mientras, apúntate a un partido.", "New arrivals will show up here. Meanwhile, join a match.")}</p>
          {Object.values(swipes).includes(false) && <button className="btn" onClick={() => run(() => api.resetPasses(uid!))}>{t("Volver a ver los descartados", "Show skipped ones again")}</button>}
        </div>
      )}
      <dialog ref={dialog} className="dialog met" onClose={() => setMet(null)}>
        {met && <>
          <div className="met-cards spotlight"><FutCard p={me} /><FutCard p={met.p} /></div>
          <h2>{t(`${met.p.name} también quiere jugar contigo`, `${met.p.name} wants to play with you too`)}</h2>
          <p>{t("Escribid para quedar o invítale a un partido.", "Chat to set something up, or send a match invite.")}</p>
          <button className="btn" onClick={() => router.push(`/chats/${met.chat}`)}>{t("Abrir chat", "Open chat")}</button>
          <button className="link" onClick={() => dialog.current?.close()}>{t("Seguir mirando", "Keep looking")}</button>
        </>}
      </dialog>
    </div>
  );
}
