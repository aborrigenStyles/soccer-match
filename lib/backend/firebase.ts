import { getApps, initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword, getAuth, GoogleAuthProvider, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut,
} from "firebase/auth";
import {
  addDoc, arrayUnion, collection, deleteDoc, doc, getDocs, getFirestore, limit, onSnapshot, orderBy, query,
  runTransaction, serverTimestamp, setDoc, updateDoc, where, writeBatch, type DocumentData, type Query,
} from "firebase/firestore";
import { cityNow } from "../time";
import type { Chat, Match, Message, Profile } from "../types";
import { AppError, chatId, type Backend, type ErrorCode } from "./types";

const AUTH_ERRORS: Record<string, ErrorCode> = {
  "auth/popup-closed-by-user": "popup", "auth/cancelled-popup-request": "popup", "auth/popup-blocked": "popup",
  "auth/invalid-credential": "credentials", "auth/wrong-password": "credentials", "auth/user-not-found": "credentials",
  "auth/email-already-in-use": "exists", "auth/weak-password": "weak", "auth/password-does-not-meet-requirements": "weak",
  "auth/invalid-email": "email", "auth/too-many-requests": "many", "auth/operation-not-allowed": "disabled",
  "auth/unauthorized-domain": "domain",
};

/** Traduce los errores de Firebase Auth a los que la interfaz sabe explicar. */
async function authCall(fn: () => Promise<unknown>) {
  try { await fn(); } catch (e) {
    const code = AUTH_ERRORS[(e as { code?: string }).code ?? ""];
    throw code ? new AppError(code) : e;
  }
}

export function firebaseBackend(): Backend {
  const app = getApps()[0] ?? initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });
  const auth = getAuth(app);
  const db = getFirestore(app);
  const fail = (e: Error) => console.error("Firestore:", e.message);
  const millis = (v: unknown) => (v && typeof v === "object" && "toMillis" in v ? (v.toMillis as () => number)() : Date.now());

  const list = <T>(q: Query, map: (id: string, d: DocumentData) => T, cb: (v: T[]) => void) =>
    onSnapshot(q, (snap) => cb(snap.docs.map((d) => map(d.id, d.data({ serverTimestamps: "estimate" })))), fail);
  const toMatch = (id: string, d: DocumentData) => ({ ...d, id }) as Match;
  const mini = (p: Profile) => ({ name: p.name, shirt: p.shirt });

  return {
    demo: false,
    watchSession: (cb) => onAuthStateChanged(auth, (u) => cb(u?.uid ?? null)),
    signIn: () => authCall(() => signInWithPopup(auth, new GoogleAuthProvider())),
    signInEmail: (email, password) => authCall(() => signInWithEmailAndPassword(auth, email, password)),
    signUpEmail: (email, password) => authCall(async () => {
      auth.languageCode = document.documentElement.lang;
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      // La cuenta ya existe aunque este correo falle.
      await sendEmailVerification(user).catch((e: Error) => console.error("Verificación:", e.message));
    }),
    resetPassword: (email) => authCall(() => {
      auth.languageCode = document.documentElement.lang;
      return sendPasswordResetEmail(auth, email);
    }),
    signOut: () => signOut(auth),
    // Se espera a que el servidor confirme. Si no, al rechazar un perfil la app entraría y saldría, y el formulario se vaciaría.
    watchProfile: (uid, cb) => onSnapshot(doc(db, "users", uid), { includeMetadataChanges: true }, (d) => {
      if (!d.metadata.hasPendingWrites) cb(d.exists() ? (d.data() as Profile) : null);
    }, fail),
    saveProfile: async (p) => {
      // Los perfiles creados con la versión de atributos traen un campo que ya no se usa.
      const { stats: _, ...clean } = p as Profile & { stats?: unknown };
      await setDoc(doc(db, "users", p.uid), clean);
    },

    watchMatches: (city, cb) => list(
      query(collection(db, "matches"), where("city", "==", city), where("status", "==", "open"), where("start", ">", cityNow(city)), orderBy("start"), limit(80)), toMatch, cb),
    watchMyMatches: (uid, cb) => list(query(collection(db, "matches"), where("playerIds", "array-contains", uid)), toMatch, cb),
    watchMatch: (id, cb) => onSnapshot(doc(db, "matches", id), (d) => cb(d.exists() ? toMatch(d.id, d.data()) : null), fail),
    createMatch: async (me, { mySlot, ...m }) => (await addDoc(collection(db, "matches"), {
      ...m, status: "open", organizer: { uid: me.uid, ...mini(me) }, playerIds: [me.uid],
      spots: { [me.uid]: { slot: mySlot, ...mini(me) } }, taken: [mySlot, ...m.guestSlots],
    })).id,
    // Transacción: si dos personas tocan el mismo sitio a la vez, solo entra una.
    joinMatch: (me, id, slot) => runTransaction(db, async (tx) => {
      const ref = doc(db, "matches", id);
      const m = (await tx.get(ref)).data() as Match | undefined;
      if (!m || m.status !== "open") throw new AppError("closed");
      if (m.taken.includes(slot)) throw new AppError("taken");
      if (m.playerIds.includes(me.uid)) return;
      tx.update(ref, {
        spots: { ...m.spots, [me.uid]: { slot, ...mini(me) } }, taken: [...m.taken, slot], playerIds: [...m.playerIds, me.uid],
      });
    }),
    leaveMatch: (uid, id) => runTransaction(db, async (tx) => {
      const ref = doc(db, "matches", id);
      const m = (await tx.get(ref)).data() as Match | undefined;
      const mine = m?.spots[uid];
      if (!m || !mine) return;
      const { [uid]: _, ...spots } = m.spots;
      tx.update(ref, { spots, taken: m.taken.filter((t) => t !== mine.slot), playerIds: m.playerIds.filter((p) => p !== uid) });
    }),
    cancelMatch: (id) => updateDoc(doc(db, "matches", id), { status: "cancelled" }),

    watchPlayers: (city, cb) => list(
      query(collection(db, "users"), where("city", "==", city), where("visible", "==", true), limit(80)), (_, d) => d as Profile, cb),
    watchSwipes: (uid, cb) => list(query(collection(db, "swipes"), where("from", "==", uid)), (_, d) => [d.to, d.like] as const,
      (rows) => cb(Object.fromEntries(rows))),
    swipe: async (me, other, like) => {
      await setDoc(doc(db, "swipes", `${me.uid}_${other.uid}`), { from: me.uid, to: other.uid, like });
      if (!like) return null;
      const id = chatId(me.uid, other.uid);
      try {
        // Las reglas solo dejan crear el chat si los dos han dicho que sí. Así nadie puede
        // averiguar quién le dio que sí antes de tiempo: un "permission-denied" es un "todavía no".
        await setDoc(doc(db, "chats", id), {
          members: [me.uid, other.uid].sort(), people: { [me.uid]: mini(me), [other.uid]: mini(other) },
          lastText: "", lastFrom: "", lastAt: serverTimestamp(), closed: false,
        });
        return id;
      } catch (e) {
        if ((e as { code?: string }).code === "permission-denied") return null;
        throw e;
      }
    },
    resetPasses: async (uid) => {
      const snap = await getDocs(query(collection(db, "swipes"), where("from", "==", uid)));
      await Promise.all(snap.docs.filter((d) => !d.data().like).map((d) => deleteDoc(d.ref)));
    },

    watchChats: (uid, cb) => list(query(collection(db, "chats"), where("members", "array-contains", uid)),
      (id, d) => ({ ...d, id, lastAt: millis(d.lastAt) }) as Chat, (c) => cb(c.sort((a, b) => b.lastAt - a.lastAt))),
    watchMessages: (t, cb) => list(query(collection(db, t.kind, t.id, "messages"), orderBy("at", "desc"), limit(200)),
      (id, d) => ({ ...d, id, at: millis(d.at) }) as Message, (m) => cb(m.reverse())),
    send: async (me, t, text, matchId) => {
      const b = writeBatch(db);
      b.set(doc(collection(db, t.kind, t.id, "messages")), { from: me.uid, name: me.name, text, matchId: matchId ?? null, at: serverTimestamp() });
      if (t.kind === "chats") b.update(doc(db, "chats", t.id), { lastText: text, lastFrom: me.uid, lastAt: serverTimestamp() });
      await b.commit();
    },

    watchBlocked: (uid, cb) => onSnapshot(doc(db, "blocks", uid), (d) => cb(d.data()?.ids ?? []), fail),
    block: async (uid, other) => {
      await setDoc(doc(db, "blocks", uid), { ids: arrayUnion(other) }, { merge: true });
      // Puede que no haya chat entre los dos; en ese caso no hay nada que cerrar.
      await updateDoc(doc(db, "chats", chatId(uid, other)), { closed: true }).catch(() => {});
    },
    report: async (uid, other, reason) => {
      await addDoc(collection(db, "reports"), { from: uid, about: other, reason, at: serverTimestamp() });
    },
  };
}
