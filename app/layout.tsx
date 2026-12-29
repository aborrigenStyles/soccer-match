import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/wdth.css";
import "@fontsource-variable/instrument-sans/index.css";
import "./globals.css";
import { Provider } from "@/components/provider";
import { Shell } from "@/components/shell";

export const metadata: Metadata = {
  title: "Rondo",
  description: "Encuentra partido y gente con quien jugar al fútbol en cualquier ciudad.",
};
export const viewport: Viewport = { themeColor: "#0a0f2c" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body><Provider><Shell>{children}</Shell></Provider></body></html>;
}
