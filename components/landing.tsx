"use client";
import { useRef, useState, type FormEvent } from "react";
import { slotsFor } from "@/lib/football";
import type { Match, Shirt } from "@/lib/types";
import { Field } from "./fields";
import { Pitch } from "./pitch";
import { useApp } from "./provider";

const s = (base: string, trim: string, pattern: Shirt["pattern"], number: number): Shirt => ({ base, trim, pattern, number });
const crew: [string, Shirt][] = [
  ["Marta", s("#d8322a", "#ffffff", "banda", 8)], ["Tom", s("#f4c21f", "#1f4fbf", "liso", 5)], ["Aïcha", s("#8b6ccf", "#ffffff", "mitades", 14)],
  ["Diego", s("#ffffff", "#7fc4e8", "aros", 9)], ["Luca", s("#1c1c22", "#ffffff", "liso", 1)], ["Inês", s("#6f2647", "#7fc4e8", "rayas", 23)],
  ["Jonas", s("#1f4fbf", "#ffffff", "liso", 6)], ["Nuria", s("#12382b", "#f4c21f", "banda", 3)], ["Camilo", s("#7fc4e8", "#6f2647", "mitades", 11)],
];
const GAP = 4;
const spots: Match["spots"] = Object.fromEntries(
  slotsFor(5).filter((x) => x.slot !== GAP).map((x, i) => [String(i), { slot: x.slot, name: crew[i][0], shirt: crew[i][1] }]));

export function LangSwitch() {
  const { lang, setLang } = useApp();
  return (
    <div className="lang" role="group" aria-label="Idioma / Language">
      {(["es", "en"] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === "es" ? "Español" : "English"}</button>
      ))}
    </div>
  );
}

function EmailForm() {
  const { t, api, run, toast } = useApp();
  const [mode, setMode] = useState<"up" | "in">("up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const up = mode === "up";
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await run(() => (up ? api.signUpEmail(email.trim(), password) : api.signInEmail(email.trim(), password)));
    setBusy(false);
  };
  const reset = async () => {
    if (!box.current?.reportValidity()) return;
    if (await run(() => api.resetPassword(email.trim())))
      toast(t("Si ese correo tiene cuenta, te llegará un enlace para cambiar la contraseña.", "If that email has an account, you'll get a link to change the password."));
  };
  return (
    <form className="auth" onSubmit={submit}>
      <div className="tabs" role="group" aria-label={t("Cuenta", "Account")}>
        <button type="button" aria-pressed={up} onClick={() => setMode("up")}>{t("Crear cuenta", "Create account")}</button>
        <button type="button" aria-pressed={!up} onClick={() => setMode("in")}>{t("Ya tengo cuenta", "I have an account")}</button>
      </div>
      <Field label={t("Correo", "Email")}><input ref={box} id="auth-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <Field label={t("Contraseña", "Password")} hint={up ? t("Mínimo 8 caracteres.", "At least 8 characters.") : undefined}>
        <input type="password" required minLength={up ? 8 : undefined} autoComplete={up ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <button className="btn big" disabled={busy}>{up ? t("Crear cuenta", "Create account") : t("Entrar", "Sign in")}</button>
      {!up && <button type="button" className="link" onClick={reset}>{t("He olvidado la contraseña", "I forgot my password")}</button>}
    </form>
  );
}

export function Landing() {
  const { t, api, run } = useApp();
  const enter = () => run(() => api.signIn());
  const pick = () => (api.demo ? void enter() : document.getElementById("auth-email")?.focus());
  return (
    <main className="landing">
      <header><span className="logo">Rondo</span><LangSwitch /></header>
      <section>
        <h1>{t("Te falta un partido. A ellos les faltas tú.", "You need a match. They need one more.")}</h1>
        <p>{t(
          "Busca quién juega hoy en la ciudad en la que estás, coge un sitio libre y preséntate con las botas. Sirve igual si llevas años aquí o si aterrizaste ayer.",
          "See who is playing today in the city you're in, take an open spot and turn up with your boots. It works whether you've lived here for years or landed yesterday.")}</p>
        {api.demo ? <button className="btn big" onClick={enter}>{t("Probar la demo", "Try the demo")}</button> : <>
          <EmailForm />
          <button className="btn ghost google" onClick={enter}>{t("Continuar con Google", "Continue with Google")}</button>
        </>}
        <p className="fine">{t("Para mayores de 18. Aquí se viene a jugar, no a ligar.", "Over 18s only. This is for football, not dating.")}</p>
      </section>
      <div className="landing-pitch"><Pitch size={5} spots={spots} onPick={pick} /></div>
    </main>
  );
}
