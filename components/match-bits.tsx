"use client";
import Link from "next/link";
import { LANGS, MATCH_LEVEL, missing } from "@/lib/football";
import { dayLabel, money } from "@/lib/time";
import type { Match } from "@/lib/types";
import { Pitch } from "./pitch";
import { useApp } from "./provider";

export function useMatchText(m: Match) {
  const { t, lang } = useApp();
  const n = missing(m);
  return {
    when: `${dayLabel(m.start, m.city, lang)}, ${m.start.slice(11)}`,
    gaps: m.status === "cancelled" ? t("Cancelado", "Cancelled") : n === 0 ? t("Completo", "Full")
      : n === 1 ? t("Falta 1", "1 spot left") : t(`Faltan ${n}`, `${n} spots left`),
    format: t(`Fútbol ${m.size}`, `${m.size}-a-side`),
    level: MATCH_LEVEL[m.level][lang],
    price: money(m.price, m.city, lang),
    langs: m.langs.map((l) => LANGS[l]).join(", "),
  };
}

export function MatchCard({ m }: { m: Match }) {
  const { t } = useApp();
  const x = useMatchText(m);
  return (
    <article className="match-card">
      <Pitch size={m.size} spots={m.spots} guestSlots={m.guestSlots} guestShirt={m.organizer.shirt} wide />
      <div className="card-body">
        <div className="row-between"><h2>{x.when}</h2><b className="gaps">{x.gaps}</b></div>
        <p className="venue">{m.venue}</p>
        <ul className="facts"><li>{x.format}</li><li>{x.level}</li><li>{x.price}</li><li>{x.langs}</li></ul>
        <p className="muted">{m.note || t(`Organiza ${m.organizer.name}.`, `Organised by ${m.organizer.name}.`)}</p>
      </div>
    </article>
  );
}

export function MatchRow({ m }: { m: Match }) {
  const x = useMatchText(m);
  return (
    <Link href={`/partidos/${m.id}`} className="match-row">
      <span className="time">{x.when}</span>
      <span className="what"><b>{m.venue}</b><small>{x.format}, {x.level.toLowerCase()}, {x.price.toLowerCase()}</small></span>
      <b className="gaps" data-off={m.status === "cancelled" || missing(m) === 0}>{x.gaps}</b>
    </Link>
  );
}
