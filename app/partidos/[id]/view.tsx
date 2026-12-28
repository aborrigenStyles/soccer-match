"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Chat } from "@/components/chat";
import { Icon } from "@/components/icons";
import { useMatchText } from "@/components/match-bits";
import { Pitch } from "@/components/pitch";
import { useApp } from "@/components/provider";
import { SafetyMenu } from "@/components/safety";
import { cityById } from "@/lib/cities";
import { POS, slotsFor } from "@/lib/football";
import { cityNow } from "@/lib/time";
import type { Match } from "@/lib/types";

export function MatchView({ id }: { id: string }) {
  const { api, t } = useApp();
  const [m, setM] = useState<Match | null | undefined>(undefined);
  useEffect(() => api.watchMatch(id, setM), [api, id]);
  if (m === undefined) return null;
  if (!m) return (
    <div className="empty"><h1>{t("Este partido no existe", "This match doesn't exist")}</h1><Link href="/" className="btn">{t("Ver partidos", "See matches")}</Link></div>
  );
  return <Detail m={m} />;
}

function Detail({ m }: { m: Match }) {
  const { api, me, uid, t, lang, run, toast } = useApp();
  const x = useMatchText(m);
  const [picked, setPicked] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const mine = m.spots[uid!];
  const owner = m.organizer.uid === uid;
  const past = m.start <= cityNow(m.city);
  const canJoin = !mine && !past && m.status === "open" && m.taken.length < m.size * 2;
  const pick = picked !== null && !m.taken.includes(picked) ? picked : null;
  const pos = (slot: number) => POS[slotsFor(m.size)[slot].pos][lang].toLowerCase();
  const city = cityById(m.city)[lang];
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([m.venue, m.address, city].filter(Boolean).join(", "))}`;

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    if (await run(fn)) toast(msg);
    setBusy(false);
    setPicked(null);
    setConfirm(false);
  };
  const share = async () => {
    const data = { title: "Rondo", text: `${m.venue}, ${x.when}. ${x.gaps}.`, url: location.href };
    if (navigator.share) await navigator.share(data).catch(() => {});
    else { await navigator.clipboard.writeText(`${data.text} ${data.url}`).then(() => toast(t("Enlace copiado", "Link copied")), () => toast(location.href)); }
  };

  return (
    <div className="match-page">
      <Link href="/" className="link back"><Icon name="back" size={18} />{t("Partidos", "Matches")}</Link>
      <section className="match-info">
        <div className="row-between"><h1>{x.when}</h1><b className="gaps" data-off={!canJoin && !mine}>{x.gaps}</b></div>
        <p className="venue big">{m.venue}</p>
        <a className="link" href={map} target="_blank" rel="noreferrer"><Icon name="pin" size={18} />{m.address ? `${m.address}, ${city}` : t(`Buscar en el mapa, ${city}`, `Find on the map, ${city}`)}</a>
        <dl>
          <div><dt>{t("Formato", "Format")}</dt><dd>{x.format}, {m.minutes} min</dd></div>
          <div><dt>{t("Nivel", "Level")}</dt><dd>{x.level}</dd></div>
          <div><dt>{t("Precio por persona", "Price per person")}</dt><dd>{x.price}</dd></div>
          <div><dt>{t("Se habla", "Spoken")}</dt><dd>{x.langs}</dd></div>
          <div><dt>{t("Material", "Gear")}</dt><dd>{m.ball && m.bibs ? t("Hay balón y petos", "Ball and bibs provided") : m.ball ? t("Hay balón", "Ball provided") : m.bibs ? t("Hay petos, falta balón", "Bibs provided, no ball") : t("Trae balón si tienes", "Bring a ball if you can")}</dd></div>
          <div><dt>{t("Organiza", "Organiser")}</dt><dd>{m.organizer.name}</dd></div>
        </dl>
        {m.note && <p className="note">{m.note}</p>}
        <button className="btn ghost" onClick={share}><Icon name="share" />{t("Compartir partido", "Share match")}</button>
      </section>

      <section className="match-pitch">
        <h2>{mine ? t(`Juegas de ${pos(mine.slot)}`, `You're playing as ${pos(mine.slot)}`)
          : canJoin ? t("Toca un hueco para elegir sitio", "Tap a gap to pick your spot") : past ? t("Este partido ya se jugó", "This match has been played") : x.gaps}</h2>
        <Pitch size={m.size} spots={m.spots} guestSlots={m.guestSlots} guestShirt={m.organizer.shirt} me={uid!} onPick={canJoin ? setPicked : undefined} picked={pick} />
        {canJoin && pick !== null && (
          <div className="join-bar">
            <button className="btn big" disabled={busy} onClick={() => act(() => api.joinMatch(me!, m.id, pick), t("Estás dentro. Saluda en el chat del partido.", "You're in. Say hi in the match chat."))}>
              {t(`Jugar de ${pos(pick)}`, `Play as ${pos(pick)}`)}
            </button>
          </div>
        )}
        {mine && !past && m.status === "open" && (!confirm
          ? <button className="link danger" onClick={() => setConfirm(true)}>{owner ? t("Cancelar partido", "Cancel match") : t("Dejar mi sitio", "Give up my spot")}</button>
          : <div className="confirm">
              <p>{owner ? t("Se cancelará para todos los apuntados. No se puede deshacer.", "It will be cancelled for everyone. This can't be undone.") : t("Tu sitio quedará libre para otra persona.", "Your spot will open up for someone else.")}</p>
              <button className="btn danger" disabled={busy} onClick={() => (owner ? act(() => api.cancelMatch(m.id), t("Partido cancelado", "Match cancelled")) : act(() => api.leaveMatch(uid!, m.id), t("Has dejado tu sitio", "You gave up your spot")))}>
                {owner ? t("Cancelar partido", "Cancel match") : t("Dejar mi sitio", "Give up my spot")}</button>
              <button className="btn ghost" onClick={() => setConfirm(false)}>{t("Seguir en el partido", "Stay in the match")}</button>
            </div>)}
      </section>

      <section className="match-chat">
        <h2>{t("Chat del partido", "Match chat")}</h2>
        {mine ? <Chat thread={{ kind: "matches", id: m.id }} /> : <p className="muted">{t("Se abre cuando tienes sitio.", "It opens once you have a spot.")}</p>}
        <p className="fine">{t("Si es la primera vez que juegas con esta gente, di a alguien dónde vas a estar.", "If it's your first time playing with this group, tell someone where you'll be.")}</p>
        {!owner && <SafetyMenu uid={m.organizer.uid} name={m.organizer.name} />}
      </section>
    </div>
  );
}
