"use client";
import Link from "next/link";
import { MatchRow } from "@/components/match-bits";
import { useApp } from "@/components/provider";
import { cityNow } from "@/lib/time";

export default function Mine() {
  const { myMatches, t } = useApp();
  const sorted = [...myMatches].sort((a, b) => a.start.localeCompare(b.start));
  const next = sorted.filter((m) => m.start > cityNow(m.city));
  const past = sorted.filter((m) => m.start <= cityNow(m.city)).reverse();
  return (
    <div className="narrow">
      <h1>{t("Mis partidos", "My matches")}</h1>
      {next.map((m) => <MatchRow key={m.id} m={m} />)}
      {!next.length && (
        <div className="empty"><h2>{t("No tienes nada a la vista", "Nothing coming up")}</h2>
          <p>{t("Busca un hueco que te encaje o monta tu propio partido.", "Find a gap that suits you or start your own match.")}</p>
          <Link className="btn" href="/">{t("Ver partidos", "See matches")}</Link></div>
      )}
      {past.length > 0 && <><h2>{t("Ya jugados", "Played")}</h2>{past.map((m) => <MatchRow key={m.id} m={m} />)}</>}
    </div>
  );
}
