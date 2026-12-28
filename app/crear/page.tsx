"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Choice, CitySelect, Field, toggle } from "@/components/fields";
import { Pitch } from "@/components/pitch";
import { useApp } from "@/components/provider";
import { cityById } from "@/lib/cities";
import { guestFill, LANGS, MATCH_LEVEL, SIZES, slotsFor } from "@/lib/football";
import { addDays, cityNow } from "@/lib/time";
import type { Level, Size } from "@/lib/types";

export default function Create() {
  const { me, uid, api, t, lang, city: browsing, run, toast, setCity: browse } = useApp();
  const router = useRouter();
  const [city, setCity] = useState(browsing);
  const [size, setSize] = useState<Size>(5);
  const [level, setLevel] = useState<Level>(me!.level);
  const [langs, setLangs] = useState(me!.langs);
  const [people, setPeople] = useState(1);
  const [ball, setBall] = useState(true);
  const [bibs, setBibs] = useState(false);
  const firstOf = (s: Size) => (slotsFor(s).find((x) => x.pos === me!.pos) ?? slotsFor(s)[1]).slot;
  const [slot, setSlot] = useState(() => firstOf(5));
  const [busy, setBusy] = useState(false);
  const guests = guestFill(size, slot, people - 1);
  const today = cityNow(city).slice(0, 10);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const start = `${v("date")}T${v("time")}`;
    if (start <= cityNow(city)) return toast(t("Esa hora ya ha pasado. Elige una más tarde.", "That time has already passed. Pick a later one."));
    if (!langs.length) return toast(t("Marca al menos un idioma.", "Pick at least one language."));
    setBusy(true);
    let id = "";
    const ok = await run(async () => {
      id = await api.createMatch(me!, {
        city, venue: v("venue"), address: v("address"), start, minutes: Number(v("minutes")), size, level,
        price: Number(v("price")) || 0, langs, ball, bibs, note: v("note"), guestSlots: guests, mySlot: slot,
      });
    });
    setBusy(false);
    if (ok) { browse(city); toast(t("Partido creado. Compártelo para llenarlo antes.", "Match created. Share it to fill it faster.")); router.push(`/partidos/${id}`); }
  };

  return (
    <form className="form create" onSubmit={submit}>
      <h1>{t("Crear partido", "Create match")}</h1>
      <div className="create-grid">
        <div className="stack">
          <div className="two">
            <Field label={t("Ciudad", "City")}><CitySelect value={city} onChange={setCity} /></Field>
            <Field label={t("Pista o campo", "Pitch")}><input name="venue" required maxLength={80} /></Field>
          </div>
          <Field label={t("Dirección", "Address")} hint={t("Usa un sitio público. Quien venga de fuera llegará con el mapa.", "Use a public place. Visitors will get there using the map.")}><input name="address" maxLength={120} /></Field>
          <div className="two">
            <Field label={t("Día", "Day")}><input name="date" type="date" required min={today} defaultValue={addDays(today, 1)} /></Field>
            <Field label={t("Hora", "Time")}><input name="time" type="time" required defaultValue="20:00" /></Field>
            <Field label={t("Duración", "Length")}><select name="minutes" defaultValue="60">{[60, 75, 90, 120].map((n) => <option key={n} value={n}>{n} min</option>)}</select></Field>
            <Field label={`${t("Precio por persona", "Price per person")} (${cityById(city).cur})`}><input name="price" type="number" min={0} step="any" defaultValue={0} /></Field>
          </div>
          <Choice<Size> label={t("Formato", "Format")} value={size} onChange={(s) => { setSize(s); setSlot(firstOf(s)); setPeople(Math.min(people, s * 2 - 1)); }} options={SIZES.map((s) => [s, t(`Fútbol ${s}`, `${s}-a-side`)])} />
          <Choice<Level> label={t("Nivel", "Level")} value={level} onChange={setLevel} options={([1, 2, 3] as Level[]).map((k) => [k, MATCH_LEVEL[k][lang]])} />
          <Choice label={t("Idiomas", "Languages")} value={langs} onChange={(l) => setLangs(toggle(langs, l))} options={Object.entries(LANGS)} />
          <label className="check"><input type="checkbox" checked={ball} onChange={(e) => setBall(e.target.checked)} />{t("Llevo balón", "I'll bring a ball")}</label>
          <label className="check"><input type="checkbox" checked={bibs} onChange={(e) => setBibs(e.target.checked)} />{t("Llevo petos", "I'll bring bibs")}</label>
          <Field label={t("Algo que deban saber", "Anything they should know")}><textarea name="note" rows={2} maxLength={200} placeholder={t("Tipo de suelo, dónde quedáis…", "Surface, meeting point…")} /></Field>
        </div>
        <div className="stack">
          <Field label={t(`¿Cuántos sois ya, contándote? ${people} de ${size * 2}`, `How many are you, including yourself? ${people} of ${size * 2}`)}>
            <input type="range" min={1} max={size * 2 - 1} value={people} onChange={(e) => setPeople(Number(e.target.value))} />
          </Field>
          <Pitch size={size} spots={{ [uid!]: { slot, name: me!.name, shirt: me!.shirt } }} guestSlots={guests} guestShirt={me!.shirt} me={uid!} onPick={setSlot} />
          <p className="muted">{t("Toca un hueco para cambiar tu sitio. Los que quedan vacíos son los que verá la gente.", "Tap a gap to move yourself. The empty ones are what people will see.")}</p>
          <button className="btn big" disabled={busy}>{t("Crear partido", "Create match")}</button>
        </div>
      </div>
    </form>
  );
}
