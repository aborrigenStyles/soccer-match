"use client";
import { LANGS, LEVEL, MOMENT, POS } from "@/lib/football";
import { shortDate } from "@/lib/time";
import type { Profile } from "@/lib/types";
import { useApp } from "./provider";
import { Shirt } from "./shirt";

export function PlayerCard({ p }: { p: Profile }) {
  const { t, lang } = useApp();
  return (
    <article className="player-card">
      <div className="locker"><Shirt shirt={p.shirt} name={p.name} size={230} /></div>
      <div className="card-body">
        <div className="row-between"><h2>{p.name}</h2><b className="pos">{POS[p.pos][lang]}</b></div>
        <p className="venue">
          {p.from && t(`De ${p.from}. `, `From ${p.from}. `)}
          {p.visitingUntil ? t(`De visita hasta el ${shortDate(p.visitingUntil, lang)}.`, `Visiting until ${shortDate(p.visitingUntil, lang)}.`) : t("Vive en la ciudad.", "Lives in the city.")}
        </p>
        <ul className="facts"><li>{LEVEL[p.level][lang]}</li>{p.moments.map((m) => <li key={m}>{MOMENT[m][lang]}</li>)}<li>{p.langs.map((l) => LANGS[l]).join(", ")}</li></ul>
        <p className="muted">{p.bio}</p>
      </div>
    </article>
  );
}
