"use client";
import { POS } from "@/lib/football";
import { attrsFor, FINISH, overall, SHORT_POS, statsOf } from "@/lib/ratings";
import type { Profile } from "@/lib/types";
import { useApp } from "./provider";
import { Shirt } from "./shirt";

type Card = Pick<Profile, "name" | "pos" | "level" | "shirt" | "stats">;

/** La carta del jugador. El tamaño lo decide el contenedor: todo va en unidades de su ancho. */
export function FutCard({ p }: { p: Card }) {
  const { lang, t } = useApp();
  const stats = statsOf(p);
  return (
    <div className="fut-box">
      <div className={`fut ${FINISH[p.level]}`}>
        <div className="fut-top">
          <span className="fut-ovr"><b title={t("Media", "Overall")}>{overall(p)}</b><abbr title={POS[p.pos][lang]}>{SHORT_POS[p.pos][lang]}</abbr></span>
          <Shirt shirt={p.shirt} size={200} />
        </div>
        <strong className="fut-name" style={{ fontSize: `${Math.min(13, 100 / Math.max(p.name.length, 1))}cqw` }}>{p.name}</strong>
        <ul>{attrsFor(p.pos).map((a, i) => <li key={i}><b>{stats[i]}</b><abbr title={a[lang][1]}>{a[lang][0]}</abbr></li>)}</ul>
      </div>
    </div>
  );
}
