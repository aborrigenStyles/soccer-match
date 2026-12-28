"use client";
import Link from "next/link";
import { useApp } from "@/components/provider";
import { Shirt } from "@/components/shirt";
import { chatTime } from "@/lib/time";

export default function Chats() {
  const { chats, uid, t, lang, unread, blocked } = useApp();
  const list = chats.filter((c) => !c.members.some((m) => blocked.includes(m)));
  return (
    <div className="narrow">
      <h1>Chats</h1>
      {list.map((c) => {
        const o = c.people[c.members.find((m) => m !== uid)!];
        return (
          <Link key={c.id} href={`/chats/${c.id}`} className="chat-row">
            <Shirt shirt={o.shirt} size={52} />
            <span className="what"><b>{o.name}</b><small>{c.lastText || t("Queréis jugar juntos. Escríbele.", "You both want to play. Say hi.")}</small></span>
            <time>{chatTime(c.lastAt, lang)}</time>{unread(c) && <i className="dot" aria-label={t("Sin leer", "Unread")} />}
          </Link>
        );
      })}
      {!list.length && (
        <div className="empty"><h2>{t("Aún no hay chats", "No chats yet")}</h2>
          <p>{t("Se abre uno cuando tú y otra persona os dais a “Quiero jugar”.", "One opens when you and another player both choose “Let's play”.")}</p>
          <Link className="btn" href="/">{t("Buscar jugadores", "Find players")}</Link></div>
      )}
    </div>
  );
}
