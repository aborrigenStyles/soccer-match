"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { Landing } from "./landing";
import { ProfileForm } from "./profile-form";
import { useApp } from "./provider";

export function Shell({ children }: { children: ReactNode }) {
  const { ready, uid, me, api, t, chats, unread } = useApp();
  const path = usePathname();
  if (!ready) return <main className="loading" aria-busy="true">Rondo</main>;
  if (!uid) return <Landing />;
  if (!me) return <main className="page narrow"><ProfileForm /></main>;

  const items: [string, IconName, string][] = [
    ["/", "ball", t("Descubrir", "Discover")],
    ["/mis-partidos", "calendar", t("Mis partidos", "My matches")],
    ["/crear", "plus", t("Crear", "Create")],
    ["/chats", "chat", "Chats"],
    ["/perfil", "shirt", t("Perfil", "Profile")],
  ];
  const news = chats.some(unread);
  return (
    <div className="shell">
      <nav className="nav" aria-label={t("Principal", "Main")}>
        <Link href="/" className="logo">Rondo</Link>
        {items.map(([href, icon, label]) => (
          <Link key={href} href={href} className="nav-item" aria-current={(href === "/" ? path === "/" : path.startsWith(href)) ? "page" : undefined}>
            <Icon name={icon} /><span>{label}</span>
            {href === "/chats" && news && <i className="dot" aria-label={t("Mensajes nuevos", "New messages")} />}
          </Link>
        ))}
        {api.demo && <p className="demo">{t("Modo demo: los jugadores y partidos son inventados.", "Demo mode: players and matches are made up.")}</p>}
      </nav>
      <main className="page">{children}</main>
    </div>
  );
}
