"use client";
import { useState, type FormEvent } from "react";
import { cityById, nearestCity } from "@/lib/cities";
import { COLORS, DEFAULT_SHIRT, LANGS, LEVEL, MOMENT, PATTERN, POS } from "@/lib/football";
import { attrsFor, DEFAULT_STATS, MAX, MIN, pointsLeft, setStat, statsOf } from "@/lib/ratings";
import { cityNow } from "@/lib/time";
import type { Level, Moment, Pattern, Pos, Profile } from "@/lib/types";
import { Choice, CitySelect, Field, toggle } from "./fields";
import { LangSwitch } from "./landing";
import { useApp } from "./provider";
import { FutCard } from "./fut-card";

export function ProfileForm() {
  const { me, uid, api, t, lang, run, toast, setCity } = useApp();
  const [p, setP] = useState<Profile>(() => me ?? {
    uid: uid!, name: "", city: "valencia", visitingUntil: null, from: "", pos: "MED", level: 2,
    langs: [lang], moments: ["tarde"], bio: "", shirt: DEFAULT_SHIRT, visible: true, adult: true,
  });
  const [adult, setAdult] = useState(!!me);
  const [busy, setBusy] = useState(false);
  const set = (v: Partial<Profile>) => setP((x) => ({ ...x, ...v }));
  const shirt = (v: Partial<Profile["shirt"]>) => set({ shirt: { ...p.shirt, ...v } });
  const stats = statsOf(p);
  const left = pointsLeft(stats);
  // Si aún no has tocado los atributos, cambian con la posición.
  const untouched = stats.join() === DEFAULT_STATS[p.pos].join();
  const today = cityNow(p.city).slice(0, 10);

  const locate = () => navigator.geolocation.getCurrentPosition(
    ({ coords }) => { const c = nearestCity(coords.latitude, coords.longitude); set({ city: c.id }); toast(t(`Ciudad más cercana: ${c.es}`, `Nearest city: ${c.en}`)); },
    () => toast(t("No tenemos permiso para ver tu ubicación. Elige la ciudad en la lista.", "Location permission is off. Pick the city from the list.")));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!p.langs.length) return toast(t("Marca al menos un idioma.", "Pick at least one language."));
    setBusy(true);
    const ok = await run(() => api.saveProfile({ ...p, stats, name: p.name.trim(), adult: true }));
    setBusy(false);
    if (ok) { setCity(p.city); toast(t("Perfil guardado", "Profile saved")); window.scrollTo(0, 0); }
  };

  const swatches = (key: "base" | "trim", label: string) => (
    <fieldset className="field"><legend>{label}</legend>
      <div className="swatches">
        {COLORS.map((c) => <button key={c} type="button" style={{ background: c }} aria-label={c} aria-pressed={p.shirt[key] === c} onClick={() => shirt({ [key]: c })} />)}
      </div>
    </fieldset>
  );

  return (
    <form className="form" onSubmit={submit}>
      <div className="row-between"><h1>{me ? t("Tu perfil", "Your profile") : t("Crea tu carta", "Create your card")}</h1><LangSwitch /></div>
      <div className="kit">
        <div className="kit-preview spotlight"><FutCard p={{ ...p, name: p.name || t("Tu nombre", "Your name") }} /></div>
        <div className="stack">
          <Field label={t("Nombre", "First name")}><input required maxLength={24} autoComplete="given-name" value={p.name} onChange={(e) => set({ name: e.target.value })} /></Field>
          <Field label={t("Dorsal", "Number")}><input type="number" min={1} max={99} required value={p.shirt.number || ""} onChange={(e) => shirt({ number: Math.min(99, Number(e.target.value)) })} /></Field>
          <Choice<Pattern> label={t("Diseño", "Design")} value={p.shirt.pattern} onChange={(pattern) => shirt({ pattern })} options={(Object.keys(PATTERN) as Pattern[]).map((k) => [k, PATTERN[k][lang]])} />
          {swatches("base", t("Color principal", "Main colour"))}
          {p.shirt.pattern !== "liso" && swatches("trim", t("Segundo color", "Second colour"))}
        </div>
      </div>

      <h2>{t("Dónde estás", "Where you are")}</h2>
      <div className="two">
        <Field label={t("Ciudad", "City")}><CitySelect value={p.city} onChange={(city) => set({ city })} /></Field>
        <Field label={t("De dónde eres", "Where you're from")}><input maxLength={40} value={p.from} onChange={(e) => set({ from: e.target.value })} /></Field>
      </div>
      <button type="button" className="link" onClick={locate}>{t("Usar mi ubicación", "Use my location")}</button>
      <Choice label={t(`¿Vives en ${cityById(p.city).es}?`, `Do you live in ${cityById(p.city).en}?`)} value={p.visitingUntil === null ? "no" : "si"}
        onChange={(v) => set({ visitingUntil: v === "si" ? p.visitingUntil ?? today : null })}
        options={[["no", t("Vivo aquí", "I live here")], ["si", t("Estoy de visita", "I'm visiting")]]} />
      {p.visitingUntil !== null && (
        <Field label={t("¿Hasta qué día?", "Until when?")} hint={t("Solo te enseñaremos partidos que puedas jugar antes de irte.", "You'll only see matches you can play before you leave.")}>
          <input type="date" required min={today} value={p.visitingUntil} onChange={(e) => set({ visitingUntil: e.target.value })} />
        </Field>
      )}

      <h2>{t("Cómo juegas", "How you play")}</h2>
      <Choice<Pos> label={t("Posición", "Position")} value={p.pos} onChange={(pos) => set({ pos, stats: untouched ? DEFAULT_STATS[pos] : stats })} options={(Object.keys(POS) as Pos[]).map((k) => [k, POS[k][lang]])} />
      <fieldset className="field stats">
        <legend>{t("Tus atributos", "Your attributes")}</legend>
        <p className="muted" role="status">{left > 0 ? t(`Te quedan ${left} puntos por repartir.`, `You have ${left} points left to spend.`) : t("Has repartido todos los puntos. Baja uno para subir otro.", "All points spent. Lower one to raise another.")}</p>
        {attrsFor(p.pos).map((a, i) => (
          <label key={i}><span>{a[lang][1]}</span>
            <input type="range" min={MIN} max={MAX} value={stats[i]} onChange={(e) => set({ stats: setStat(stats, i, Number(e.target.value)) })} /><b>{stats[i]}</b></label>
        ))}
        <small>{t("Todo el mundo reparte los mismos puntos. La media sale de lo que más cuenta en tu posición.", "Everyone gets the same points. Your overall comes from what matters most in your position.")}</small>
      </fieldset>
      <Choice<Level> label={t("Nivel (decide si tu carta es bronce, plata u oro)", "Level (makes your card bronze, silver or gold)")} value={p.level} onChange={(level) => set({ level })} options={([1, 2, 3] as Level[]).map((k) => [k, LEVEL[k][lang]])} />
      <Choice<Moment> label={t("Cuándo puedes", "When you're free")} value={p.moments} onChange={(m) => set({ moments: toggle(p.moments, m) })} options={(Object.keys(MOMENT) as Moment[]).map((k) => [k, MOMENT[k][lang]])} />
      <Choice label={t("Idiomas que hablas", "Languages you speak")} value={p.langs} onChange={(l) => set({ langs: toggle(p.langs, l) })} options={Object.entries(LANGS)} />
      <Field label={t("Algo sobre ti en el campo", "Something about you on the pitch")}><textarea rows={3} maxLength={160} value={p.bio} onChange={(e) => set({ bio: e.target.value })} /></Field>

      <label className="check"><input type="checkbox" checked={p.visible} onChange={(e) => set({ visible: e.target.checked })} />
        {t("Quiero que otros jugadores de la ciudad me encuentren", "Let other players in the city find me")}</label>
      {!me && <label className="check"><input type="checkbox" required checked={adult} onChange={(e) => setAdult(e.target.checked)} />{t("Tengo 18 años o más", "I'm 18 or older")}</label>}
      <button className="btn big" disabled={busy}>{me ? t("Guardar perfil", "Save profile") : t("Guardar y ver partidos", "Save and see matches")}</button>
    </form>
  );
}
