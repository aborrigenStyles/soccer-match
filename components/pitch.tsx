"use client";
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

const Lines = ({ wide }: { wide?: boolean }) => (
  <svg className="pitch-lines" viewBox={wide ? "0 0 160 100" : "0 0 100 134"} preserveAspectRatio="none" aria-hidden="true">
    {wide ? (
      <><rect x="2" y="3" width="156" height="94" /><path d="M80 3V97M2 27h20v46H2M158 27h-20v46h20" /><circle cx="80" cy="50" r="15" /></>
    ) : (
      <><rect x="3" y="2" width="94" height="130" /><path d="M3 67H97M27 2v17h46V2M27 132v-17h46v17" /><circle cx="50" cy="67" r="13" /></>
    )}
  </svg>
);

export function Pitch({ size, spots = {}, guestSlots = [], guestShirt, onPick, picked, me, wide }: Props) {
  const { t, lang } = useApp();
  const bySlot = new Map(Object.entries(spots).map(([uid, s]) => [s.slot, { uid, ...s }]));
  const px = wide ? (size === 11 ? 24 : 32) : size === 11 ? 38 : 50;
  return (
    <div className={wide ? "pitch wide" : "pitch"}>
      <Lines wide={wide} />
      {slotsFor(size).map((s) => {
        const p = bySlot.get(s.slot);
        const style = wide ? { left: `${s.y}%`, top: `${s.x}%` } : { left: `${s.x}%`, top: `${s.y}%` };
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
