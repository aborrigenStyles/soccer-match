"use client";
import { useRef, useState } from "react";
import { useApp } from "./provider";

/** Denunciar y bloquear, siempre a mano donde aparece otra persona. */
export function SafetyMenu({ uid: other, name }: { uid: string; name: string }) {
  const { t, api, uid, run, toast } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const done = (m: string) => { ref.current?.close(); setReason(""); toast(m); };
  return (
    <>
      <button type="button" className="link" onClick={() => ref.current?.showModal()}>{t("Denunciar o bloquear", "Report or block")}</button>
      <dialog ref={ref} className="dialog">
        <h2>{t(`Un problema con ${name}`, `A problem with ${name}`)}</h2>
        <label className="field"><span>{t("¿Qué ha pasado?", "What happened?")}</span><textarea rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
        <div className="stack">
          <button className="btn" disabled={!reason.trim()} onClick={async () => {
            if (await run(async () => { await api.report(uid!, other, reason.trim()); await api.block(uid!, other); }))
              done(api.demo ? t(`${name} bloqueado. En la demo la denuncia no se envía.`, `${name} blocked. Reports aren't sent in the demo.`) : t(`Denuncia enviada y ${name} bloqueado`, `Report sent and ${name} blocked`));
          }}>{t("Denunciar y bloquear", "Report and block")}</button>
          <button className="btn ghost" onClick={async () => { if (await run(() => api.block(uid!, other))) done(t(`${name} bloqueado`, `${name} blocked`)); }}>{t("Solo bloquear", "Just block")}</button>
          <button className="link" onClick={() => ref.current?.close()}>{t("Volver", "Go back")}</button>
        </div>
      </dialog>
    </>
  );
}
