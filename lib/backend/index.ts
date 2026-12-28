import { demoBackend } from "./demo";
import type { Backend } from "./types";

export * from "./types";

export const usesFirebase = Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);

export const loadBackend = async (): Promise<Backend> =>
  usesFirebase ? (await import("./firebase")).firebaseBackend() : demoBackend();
