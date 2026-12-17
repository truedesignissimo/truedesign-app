"use client";

import { useRef, useState } from "react";
import { registerPendingUser } from "../../registrati/actions";
import HomeLogin from "../home-login";
import s from "./guest.module.css";

type Mode = "register" | "login" | "choose";

function Signup({ login }: { login: () => void }) {
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  if (done) return <p role="status">Richiesta inviata. Dopo l’approvazione riceverai un’email per scegliere la password.</p>;
  return <form onSubmit={async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setNotice("");
    try {
      const result = await registerPendingUser({
        firstName:String(data.get("firstName")), lastName:String(data.get("lastName")), email:String(data.get("email"))
      });
      if (result.ok) setDone(true);
      else setNotice(result.error);
    } catch {
      setNotice("Invio non riuscito. Riprova tra poco.");
    } finally { setBusy(false); }
  }}>
    <label>Nome<input name="firstName" required autoComplete="given-name" /></label>
    <label>Cognome<input name="lastName" required autoComplete="family-name" /></label>
    <label>Email<input name="email" required type="email" autoComplete="email" /></label>
    {notice && <p role="alert">{notice}</p>}
    <button type="submit" disabled={busy}>{busy ? "Invio…" : "Invia richiesta"}</button>
    <div>Hai già un account? <button type="button" onClick={login}>Login</button></div>
  </form>;
}

export default function GuestAccess() {
  const [mode, setMode] = useState<Mode>("choose");
  const root = useRef<HTMLElement>(null);
  const open = mode !== "choose";
  function change(next:Mode) {
    const el = root.current!;
    if (!open) el.scrollIntoView({block:"start",behavior:"instant"});
    setMode(next);
    requestAnimationFrame(() => {
      el.querySelector<HTMLElement>(next === "choose" ? "[data-choice="+mode+"]" : "form input")?.focus({preventScroll:true});
    });
  }
  return <section ref={root} id="accesso" className={s.guest} data-guest="" data-mode={mode} aria-label="Accesso"
    onKeyDown={e => { if (open && e.key === "Escape") change("choose"); }}>
    <div className={s.choices}>
      <button disabled={open} data-choice="register" onClick={()=>change("register")}>Iscriviti</button>
      <i aria-hidden="true"/>
      <button disabled={open} data-choice="login" onClick={()=>change("login")}>Login</button>
    </div>
    {open && <>
      <div key={mode} className={s.panel}>
        {mode === "register" ? <Signup login={()=>change("login")} /> :
          <HomeLogin isAuthenticated={false} onRegister={()=>change("register")} />}
      </div>
      <button className={s.back} onClick={()=>change("choose")}>Indietro</button>
    </>}
    <div className={s.signature}>truedesign.app<span>Smart tools. Extraordinary work.</span></div>
  </section>;
}
