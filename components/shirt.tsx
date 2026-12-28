import { useId } from "react";
import type { Shirt as T } from "@/lib/types";

const BODY = "M34 8 L10 20 L3 44 L20 50 L24 41 L24 94 L76 94 L76 41 L80 50 L97 44 L90 20 L66 8 C60 16 40 16 34 8 Z";

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

function Pattern({ p, fill }: { p: T["pattern"]; fill: string }) {
  if (p === "rayas") return <>{[12, 34, 56, 78].map((x) => <rect key={x} x={x} width="10" height="100" fill={fill} />)}</>;
  if (p === "aros") return <>{[22, 46, 70].map((y) => <rect key={y} y={y} width="100" height="12" fill={fill} />)}</>;
  if (p === "banda") return <path d="M18 8 L36 8 L82 78 L82 100 L74 100 Z" fill={fill} />;
  if (p === "mitades") return <rect x="50" width="50" height="100" fill={fill} />;
  return null;
}

/** La camiseta es la identidad de cada jugador: aquí no hay fotos. */
export function Shirt({ shirt, name, size = 48, title }: { shirt: T; name?: string; size?: number; title?: string }) {
  const id = useId();
  const big = size >= 90;
  const ink = lum(shirt.base) > 0.55 ? "#12382b" : "#ffffff";
  const halo = ink === "#ffffff" ? "#12382b" : "#ffffff";
  const text = { fill: ink, stroke: halo, strokeWidth: shirt.pattern === "liso" ? 0 : 6, paintOrder: "stroke" as const, textAnchor: "middle" as const };
  return (
    <svg className="shirt" width={size} height={size} viewBox="0 0 100 100" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <clipPath id={id}><path d={BODY} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width="100" height="100" fill={shirt.base} />
        <Pattern p={shirt.pattern} fill={shirt.trim} />
      </g>
      <path d={BODY} className="shirt-line" fill="none" strokeWidth={big ? 1.6 : 3} strokeLinejoin="round" />
      {big && name && <text {...text} strokeWidth={text.strokeWidth / 2} x="50" y="33" fontSize={Math.min(10, 62 / Math.max(name.length, 1))} fontWeight="700">{name}</text>}
      <text {...text} className="shirt-number" x="50" y={big ? 76 : 72} fontSize={big ? 44 : 46}>{shirt.number}</text>
    </svg>
  );
}

export const EmptyShirt = ({ size = 48 }: { size?: number }) => (
  <svg className="shirt-empty" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <path d={BODY} strokeWidth="5" strokeDasharray="9 7" strokeLinejoin="round" />
  </svg>
);
