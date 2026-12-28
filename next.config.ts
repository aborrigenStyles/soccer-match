import type { NextConfig } from "next";

/** Firebase App Hosting entrega la configuración web en FIREBASE_WEBAPP_CONFIG al compilar. */
const web = JSON.parse(process.env.FIREBASE_WEBAPP_CONFIG || "null") as Record<string, string> | null;

const config: NextConfig = web && !process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? {
  env: {
    NEXT_PUBLIC_FIREBASE_API_KEY: web.apiKey,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: web.authDomain,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: web.projectId,
    NEXT_PUBLIC_FIREBASE_APP_ID: web.appId,
  },
} : {};

export default config;
