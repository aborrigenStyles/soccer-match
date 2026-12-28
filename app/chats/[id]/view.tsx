"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Chat } from "@/components/chat";
import { Icon } from "@/components/icons";
import { useMatchText } from "@/components/match-bits";
import { useApp } from "@/components/provider";
import { SafetyMenu } from "@/components/safety";
import { Shirt } from "@/components/shirt";
import { missing } from "@/lib/football";
import { cityNow } from "@/lib/time";
import type { Match } from "@/lib/types";

export function ChatView({ id }: { id: string }) {
  const { chats, uid, t, markRead, myMatches } = useApp();
  const chat = chats.find((c) => c.id === id);
  const at = chat?.lastAt;
  useEffect(() => { if (at) markRead(id); }, [id, at]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!chat) return <div className="empty"><h1>{t("No encuentro este chat", "Can't find this chat")}</h1><Link className="btn" href="/chats">{t("Ver chats", "See chats")}</Link></div>;
  const other = chat.members.find((m) => m !== uid)!;
  const o = chat.people[other];
  const open = myMatches.filter((m) => m.status === "open" && missing(m) > 0 && m.start > cityNow(m.city) && !m.playerIds.includes(other));
  return (
    <div className="narrow chat-page">
      <header className="row-between">
        <div className="who"><Link href="/chats" aria-label={t("Volver a chats", "Back to chats")}><Icon name="back" /></Link><Shirt shirt={o.shirt} size={44} /><h1>{o.name}</h1></div>
        <SafetyMenu uid={other} name={o.name} />
      </header>
      <Chat thread={{ kind: "chats", id }} closed={chat.closed} />
      {!chat.closed && (
        <div className="invites">
          {open.map((m) => <Invite key={m.id} m={m} chat={id} />)}
          {!open.length && <Link className="link" href="/crear">{t(`Crear un partido e invitar a ${o.name}`, `Create a match and invite ${o.name}`)}</Link>}
        </div>
      )}
    </div>
  );
}

function Invite({ m, chat }: { m: Match; chat: string }) {
  const { api, me, t, run } = useApp();
  const x = useMatchText(m);
  return (
    <button className="chip" onClick={() => run(() => api.send(me!, { kind: "chats", id: chat }, t(`¿Te vienes? ${x.when}, ${m.venue}.`, `Fancy joining? ${x.when}, ${m.venue}.`), m.id))}>
      {t("Invitar:", "Invite:")} {x.when}, {m.venue}
    </button>
  );
}
