"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { chatTime } from "@/lib/time";
import type { Message, Thread } from "@/lib/types";
import { Icon } from "./icons";
import { useApp } from "./provider";

export function Chat({ thread, closed }: { thread: Thread; closed?: boolean }) {
  const { api, me, uid, t, lang, run, blocked } = useApp();
  const [list, setList] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const { kind, id } = thread;
  useEffect(() => api.watchMessages({ kind, id }, setList), [api, kind, id]);
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [list.length]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    setText("");
    if (!(await run(() => api.send(me!, thread, v)))) setText(v);
  };
  const shown = list.filter((m) => !blocked.includes(m.from));
  return (
    <div className="chat">
      <div className="messages" ref={box} role="log" aria-label="Chat">
        {shown.length === 0 && <p className="muted">{t("Todavía no hay mensajes. Saluda y pregunta lo que necesites saber.", "No messages yet. Say hi and ask whatever you need to know.")}</p>}
        {shown.map((m) => (
          <div key={m.id} className={m.from === uid ? "msg mine" : "msg"}>
            {m.from !== uid && kind === "matches" && <b>{m.name}</b>}
            <p>{m.text}</p>
            {m.matchId && <Link href={`/partidos/${m.matchId}`}>{t("Ver partido", "See match")}</Link>}
            <time>{chatTime(m.at, lang)}</time>
          </div>
        ))}
      </div>
      {closed ? <p className="muted">{t("Este chat está cerrado.", "This chat is closed.")}</p> : (
        <form onSubmit={submit}>
          <input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder={t("Escribe un mensaje", "Write a message")} aria-label={t("Mensaje", "Message")} />
          <button className="btn" aria-label={t("Enviar", "Send")}><Icon name="send" /></button>
        </form>
      )}
    </div>
  );
}
