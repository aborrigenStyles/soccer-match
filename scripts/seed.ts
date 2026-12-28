/** Carga en Firestore los jugadores y partidos inventados del modo demo. Uso en README.md. */
import { readFileSync } from "node:fs";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { FieldPath, getFirestore, type DocumentData, type DocumentReference } from "firebase-admin/firestore";
import { likesBack, seedMatches, seedPlayers } from "../lib/backend/seed-data";
import { CITIES } from "../lib/cities";

const PREFIX = "demo-";
const projectId: string = JSON.parse(readFileSync(".firebaserc", "utf8")).projects.default;

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const clean = args.includes("--clean");
  const wanted = args.filter((a) => !a.startsWith("--"));
  const unknown = wanted.filter((w) => !CITIES.some((c) => c.id === w));
  if (unknown.length) throw new Error(`Ciudad desconocida: ${unknown.join(", ")}. Mira los id en lib/cities.ts.`);
  const cities = wanted.length ? wanted : CITIES.map((c) => c.id);
  const players = cities.flatMap(seedPlayers);
  const matches = cities.flatMap(seedMatches);

  if (dry) {
    console.log(`${clean ? "Borraría lo inventado" : `Crearía ${players.length} jugadores y hasta ${matches.length} partidos`} en ${projectId}. No se ha escrito nada.`);
    return;
  }
  const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!keyFile) throw new Error("Falta GOOGLE_APPLICATION_CREDENTIALS con la ruta de la clave privada. Está explicado en README.md.");
  const keyProject = JSON.parse(readFileSync(keyFile, "utf8")).project_id;
  if (keyProject && keyProject !== projectId) throw new Error(`La clave es del proyecto ${keyProject}, no de ${projectId}.`);

  const db = getFirestore(initializeApp({ credential: applicationDefault(), projectId }));
  const inBatches = async <T>(rows: T[], add: (b: FirebaseFirestore.WriteBatch, row: T) => void) => {
    for (let i = 0; i < rows.length; i += 400) {
      const b = db.batch();
      rows.slice(i, i + 400).forEach((r) => add(b, r));
      await b.commit();
    }
  };

  if (clean) {
    // "demo." va justo después de "demo-", así que el rango abarca solo los id inventados.
    const byId = async (col: string) => (await db.collection(col).where(FieldPath.documentId(), ">=", PREFIX).where(FieldPath.documentId(), "<", "demo.").get()).docs;
    const swipesTo = (await db.collection("swipes").where("to", ">=", PREFIX).where("to", "<", "demo.").get()).docs;
    const chats = (await db.collection("chats").get()).docs.filter((d) => (d.data().members as string[]).some((m) => m.startsWith(PREFIX)));
    const refs = new Map([...(await byId("users")), ...(await byId("swipes")), ...swipesTo].map((d) => [d.ref.path, d.ref]));
    await inBatches([...refs.values()], (b, r) => b.delete(r));
    // Partidos y chats llevan mensajes dentro: hay que borrarlos con su contenido.
    const deep = [...(await byId("matches")), ...chats];
    for (const d of deep) await db.recursiveDelete(d.ref);
    console.log(`Borrados ${refs.size + deep.length} documentos inventados de ${projectId}.`);
    return;
  }

  await inBatches(players, (b, p) => b.set(db.doc(`users/${p.uid}`), p));

  const refs = matches.map((m) => db.doc(`matches/${m.id}`));
  const exists = new Set((await db.getAll(...refs)).filter((d) => d.exists).map((d) => d.id));
  const fresh = matches.filter((m) => !exists.has(m.id));
  await inBatches(fresh, (b, { id, ...m }) => b.set(db.doc(`matches/${id}`), m));

  const real = (await db.collection("users").get()).docs.filter((d) => !d.id.startsWith(PREFIX));
  const likes: [DocumentReference, DocumentData][] = real.flatMap((u) => players.filter((p) => p.city === u.data().city && likesBack(p.uid))
    .map((p): [DocumentReference, DocumentData] => [db.doc(`swipes/${p.uid}_${u.id}`), { from: p.uid, to: u.id, like: true }]));
  await inBatches(likes, (b, [ref, data]) => b.set(ref, data));

  console.log(`${projectId}: ${players.length} jugadores, ${fresh.length} partidos nuevos y ${likes.length} "quiero jugar" para ${real.length} perfiles reales.`);
}

main().catch((e: Error) => { console.error(e.message); process.exit(1); });
