"use client";
import type { CSSProperties } from "react";
import { POS, slotsFor } from "@/lib/football";
import type { Match, Shirt as ShirtT, Size } from "@/lib/types";
import { useApp } from "./provider";
import { EmptyShirt, Shirt } from "./shirt";

type Props = {
  size: Size;
  spots?: Match["spots"];
  guestSlots?: number[];
  guestShirt?: ShirtT;
  /** Si se pasa, los huecos se pueden pulsar. */
  onPick?: (slot: number) => void;
  picked?: number | null;
  me?: string;
  wide?: boolean;
};

/** Proyecta un punto del campo (en %) como si la cámara estuviera detrás de una portería. */
const project = (x: number, y: number) => {
  const d = y / 100;
  return { x: 50 + (x - 50) * (0.7 + 0.28 * d), y: 5 + 91 * (0.86 * d + 0.14 * d * d), scale: 0.84 + 0.2 * d };
};
const at = (x: number, y: number) => { const p = project(x, y); return `${p.x.toFixed(2)} ${(p.y * 1.24).toFixed(2)}`; };
const poly = (...pts: [number, number][]) => `M${pts.map(([x, y]) => at(x, y)).join("L")}`;
const circle = poly(...Array.from({ length: 41 }, (_, i): [number, number] => [50 + 14 * Math.cos((i * Math.PI) / 20), 50 + 10 * Math.sin((i * Math.PI) / 20)]));
const STRIPES = 10;

const Lines = ({ wide }: { wide?: boolean }) => wide ? (
  <svg className="pitch-lines" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
    {[0, 2, 4, 6].map((i) => <rect key={i} className="mow" x={i * 20 + 10} width="20" height="100" />)}
    <rect x="3" y="5" width="154" height="90" /><path d="M80 5V95M3 27h20v46H3M157 27h-20v46h20" /><circle cx="80" cy="50" r="15" />
  </svg>
) : (
  <svg className="pitch-lines" viewBox="0 0 100 124" aria-hidden="true">
    <path className="turf" d={`${poly([-4, -3], [104, -3], [104, 103], [-4, 103])}Z`} />
    {Array.from({ length: STRIPES / 2 }, (_, i) => {
      const y = (i * 200) / STRIPES;
      return <path key={i} className="mow" d={`${poly([-4, y], [104, y], [104, y + 100 / STRIPES], [-4, y + 100 / STRIPES])}Z`} />;
    })}
    <path d={`${poly([0, 0], [100, 0], [100, 100], [0, 100])}Z`} /><path d={poly([0, 50], [100, 50])} /><path d={circle} />
    <path d={poly([26, 0], [26, 14], [74, 14], [74, 0])} /><path d={poly([26, 100], [26, 86], [74, 86], [74, 100])} />
  </svg>
);

export function Pitch({ size, spots = {}, guestSlots = [], guestShirt, onPick, picked, me, wide }: Props) {
  const { t, lang } = useApp();
  const bySlot = new Map(Object.entries(spots).map(([uid, s]) => [s.slot, { uid, ...s }]));
  const px = wide ? (size === 11 ? 24 : 32) : size === 11 ? 38 : size === 5 ? 54 : 44;
  return (
    <div className={wide ? "pitch wide" : "pitch"}>
      <Lines wide={wide} />
      {slotsFor(size).map((s) => {
        const p = bySlot.get(s.slot);
        const q = project(s.x, s.y);
        const style = wide ? { left: `${s.y}%`, top: `${s.x}%` } : { left: `${q.x}%`, top: `${q.y}%`, "--depth": q.scale } as CSSProperties;
        const pos = POS[s.pos][lang];
        if (p) return (
          <div key={s.slot} className={p.uid === me ? "slot mine" : "slot"} style={style}>
            <Shirt shirt={p.shirt} size={px} title={`${p.name}, ${pos}`} />
            {!wide && size !== 11 && <span>{p.name}</span>}
          </div>
        );
        if (guestSlots.includes(s.slot)) return (
          <div key={s.slot} className="slot guest" style={style}>
            <Shirt shirt={{ ...(guestShirt ?? { base: "#ffffff", trim: "#ffffff", pattern: "liso" }), number: s.slot + 1 }} size={px} title={t("Sitio ocupado", "Taken spot")} />
          </div>
        );
        if (!onPick) return <div key={s.slot} className="slot" style={style}><EmptyShirt size={px} /></div>;
        const team = s.team === 0 ? t("equipo de arriba", "top team") : t("equipo de abajo", "bottom team");
        return (
          <button key={s.slot} type="button" className="slot free" style={style} aria-pressed={picked === s.slot}
            aria-label={`${t("Hueco de", "Open spot:")} ${pos.toLowerCase()}, ${team}`} onClick={() => onPick(s.slot)}>
            <EmptyShirt size={px} />
            {size !== 11 && <span>{pos}</span>}
          </button>
        );
      })}
    </div>
  );
}
