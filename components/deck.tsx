"use client";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Icon } from "./icons";

type Props = {
  id: string;
  children: ReactNode;
  behind?: ReactNode;
  noLabel: string;
  yesLabel: string;
  onNo: () => void;
  onYes: () => void;
  /** false si "sí" abre otra pantalla y la carta debe seguir en la baraja. */
  yesDiscards?: boolean;
};

const LIMIT = 90;

export function Deck({ id, children, behind, noLabel, yesLabel, onNo, onYes, yesDiscards = true }: Props) {
  const [x, setX] = useState(0);
  const [phase, setPhase] = useState<"idle" | "drag" | "out">("idle");
  const start = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => { setX(0); setPhase("idle"); }, [id]);

  const decide = (yes: boolean) => {
    if (phase === "out") return;
    if (yes && !yesDiscards) { setX(0); setPhase("idle"); return onYes(); }
    setPhase("out");
    setX(yes ? 700 : -700);
    setTimeout(yes ? onYes : onNo, 230);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current || phase === "out") return;
    const dx = e.clientX - start.current.x;
    if (phase === "idle") {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.current.y)) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setPhase("drag");
    }
    setX(dx);
  };
  const end = () => {
    if (!start.current) return;
    start.current = null;
    if (phase !== "drag") return;
    if (Math.abs(x) > LIMIT) decide(x > 0);
    else { setX(0); setPhase("idle"); }
  };

  return (
    <div className="deck" onKeyDown={(e) => { if (e.key === "ArrowLeft") decide(false); if (e.key === "ArrowRight") decide(true); }}>
      <div className="deck-stack">
        {behind && <div className="card behind" aria-hidden="true" inert>{behind}</div>}
        <div key={id} className="card front" data-phase={phase} style={{ transform: `translateX(${x}px) rotate(${x / 28}deg)` }}
          onPointerDown={(e) => { if (e.button === 0) start.current = { x: e.clientX, y: e.clientY }; }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
          {children}
          <span className="stamp yes" style={{ opacity: Math.max(0, Math.min(1, x / LIMIT)) }} aria-hidden="true">{yesLabel}</span>
          <span className="stamp no" style={{ opacity: Math.max(0, Math.min(1, -x / LIMIT)) }} aria-hidden="true">{noLabel}</span>
        </div>
      </div>
      <div className="deck-actions">
        <button className="btn ghost" onClick={() => decide(false)}><Icon name="close" />{noLabel}</button>
        <button className="btn" onClick={() => decide(true)}><Icon name="check" />{yesLabel}</button>
      </div>
    </div>
  );
}
