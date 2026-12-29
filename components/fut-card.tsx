"use client";
import { LEVEL, POS } from "@/lib/football";
import { FINISH, SHORT_POS } from "@/lib/ratings";
import type { Profile } from "@/lib/types";
import { useApp } from "./provider";
import { Shirt } from "./shirt";

type Card = Pick<Profile, "name" | "pos" | "level" | "shirt">;

/** La carta del jugador. El tamaño lo decide el contenedor: todo va en unidades de su ancho. */
export function FutCard({ p }: { p: Card }) {
  const { lang } = useApp();
  return (
    <div className="fut-box">
      <div className={`fut ${FINISH[p.level]}`}>
        <abbr className="fut-pos" title={POS[p.pos][lang]}>{SHORT_POS[p.pos][lang]}</abbr>
        <Shirt shirt={p.shirt} size={200} />
        <strong className="fut-name" style={{ fontSize: `${Math.min(14, 104 / Math.max(p.name.length, 1))}cqw` }}>{p.name}</strong>
        <span className="fut-level">{LEVEL[p.level][lang]}</span>
      </div>
    </div>
  );
}
