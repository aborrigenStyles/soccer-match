"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppError, loadBackend, type Backend } from "@/lib/backend";
import type { Chat, Lang, Match, Profile } from "@/lib/types";

type Ctx = {
  ready: boolean;
  api: Backend;
  uid: string | null;
  me: Profile | null;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (es: string, en: string) => string;
  city: string;
  setCity: (c: string) => void;
  myMatches: Match[];
  chats: Chat[];
  blocked: string[];
  swipes: Record<string, boolean>;
  unread: (c: Chat) => boolean;
  markRead: (id: string) => void;
  toast: (msg: string) => void;
  /** Ejecuta una acción y explica el error si falla. Devuelve si ha ido bien. */
  run: (fn: () => Promise<unknown>) => Promise<boolean>;
};

const AppContext = createContext<Ctx | null>(null);
export const useApp = () => useContext(AppContext)!;

const load = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") as T; } catch { return d; } };
const store = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navegación privada */ } };

/** Preferencia guardada en este navegador. */
export function useLocal<T>(key: string, initial: T) {
  const [v, set] = useState(initial);
  useEffect(() => { set(load(key, initial)); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return [v, useCallback((n: T) => { set(n); store(key, n); }, [key])] as const;
}

export function Provider({ children }: { children: ReactNode }) {
  const [api, setApi] = useState<Backend | null>(null);
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  const [me, setMe] = useState<Profile | null | undefined>(undefined);
  const [lang, setLangState] = useState<Lang>("es");
  const [browseCity, setCity] = useLocal<string>("rondo-city", "");
  const [read, setRead] = useLocal<Record<string, number>>("rondo-read", {});
  const [myMatches, setMyMatches] = useState<Match[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [swipes, setSwipes] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const l = load<Lang | "">("rondo-lang", "") || (navigator.language.startsWith("es") ? "es" : "en");
    setLangState(l);
    document.documentElement.lang = l;
    loadBackend().then(setApi);
  }, []);
  useEffect(() => api?.watchSession((u) => { setMe(undefined); setUid(u); }), [api]);
  useEffect(() => {
    if (!api || !uid) return;
    const subs = [
      api.watchProfile(uid, setMe), api.watchMyMatches(uid, setMyMatches), api.watchChats(uid, setChats),
      api.watchBlocked(uid, setBlocked), api.watchSwipes(uid, setSwipes),
    ];
    return () => subs.forEach((f) => f());
  }, [api, uid]);

  const toast = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 4500);
  }, []);

  const value = useMemo<Ctx>(() => {
    const t = (es: string, en: string) => (lang === "es" ? es : en);
    return {
      ready: !!api && uid !== undefined && (uid === null || me !== undefined),
      api: api!, uid: uid ?? null, me: me ?? null, lang, t, toast,
      setLang: (l) => { setLangState(l); store("rondo-lang", l); document.documentElement.lang = l; },
      city: browseCity || me?.city || "valencia", setCity,
      myMatches, chats, blocked, swipes,
      unread: (c) => c.lastFrom !== "" && c.lastFrom !== uid && c.lastAt > (read[c.id] ?? 0),
      markRead: (id) => setRead({ ...read, [id]: Date.now() }),
      run: async (fn) => {
        try { await fn(); return true; }
        catch (e) {
          const code = e instanceof AppError ? e.code : (e as { code?: string }).code === "permission-denied" ? "denied" : "";
          if (!code) console.error(e);
          toast(code === "taken" ? t("Alguien acaba de coger ese sitio. Elige otro.", "Someone just took that spot. Pick another one.")
            : code === "closed" ? t("Este partido ya no está abierto.", "This match is no longer open.")
            : code === "popup" ? t("Se cerró la ventana de Google. Vuelve a pulsar para entrar.", "The Google window closed. Press again to sign in.")
            : code === "credentials" ? t("El correo o la contraseña no coinciden.", "That email and password don't match.")
            : code === "exists" ? t("Ya hay una cuenta con ese correo. Pulsa «Ya tengo cuenta» o entra con Google.", "There's already an account with that email. Choose “I have an account” or use Google.")
            : code === "weak" ? t("Esa contraseña es demasiado fácil. Prueba con una más larga.", "That password is too weak. Try a longer one.")
            : code === "email" ? t("Ese correo no parece válido. Revísalo.", "That email doesn't look right. Check it.")
            : code === "many" ? t("Demasiados intentos. Espera unos minutos y vuelve a probar.", "Too many attempts. Wait a few minutes and try again.")
            : code === "disabled" ? t("Este modo de entrar aún no está activado en Firebase.", "This sign-in method isn't enabled in Firebase yet.")
            : code === "denied" ? t("Firebase no ha aceptado los datos. No es tu conexión: hay que revisar las reglas.", "Firebase rejected the data. It isn't your connection: the rules need checking.")
            : code === "domain" ? t("Este dominio no está autorizado en Firebase.", "This domain isn't authorised in Firebase.")
            : t("No se ha podido completar. Revisa la conexión y vuelve a probar.", "That didn't go through. Check your connection and try again."));
          return false;
        }
      },
    };
  }, [api, uid, me, lang, browseCity, setCity, myMatches, chats, blocked, swipes, read, setRead, toast]);

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="toast" role="status" data-on={msg !== ""}>{msg}</div>
    </AppContext.Provider>
  );
}
