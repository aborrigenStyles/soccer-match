"use client";
import type { ReactNode } from "react";
import { CITIES } from "@/lib/cities";
import { useApp } from "./provider";

export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
);

export function Choice<T extends string | number>({ label, options, value, onChange }: {
  label: string; options: [T, string][]; value: T | T[]; onChange: (v: T) => void;
}) {
  const on = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="chips">
        {options.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={on(v)} onClick={() => onChange(v)}>{l}</button>)}
      </div>
    </fieldset>
  );
}

export function CitySelect({ value, onChange, className, label }: { value: string; onChange: (c: string) => void; className?: string; label?: string }) {
  const { lang } = useApp();
  return (
    <select className={className} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {[...CITIES].sort((a, b) => a[lang].localeCompare(b[lang], lang)).map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}
    </select>
  );
}

export const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
