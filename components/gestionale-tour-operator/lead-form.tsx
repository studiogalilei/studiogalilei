"use client";

import Link from "next/link";
import { useRef, useState, type FocusEvent, type FormEvent } from "react";
import { Arrow } from "./icons";
import { answers, readUtm, track } from "./tracking";

/*
 * FORM_ENDPOINT: the URL that receives the lead as a JSON POST (Platform webhook, Zapier, Make).
 * While it is empty, sending opens WhatsApp with the details already written (the lead is
 * confirmed by hand), as in the original page.
 */
const FORM_ENDPOINT = "";
export const WA_NUMBER = "393711169430";

type Field = "azienda" | "nome" | "email" | "telefono";

const rules: Record<Field, (v: string) => boolean> = {
  azienda: (v) => v.trim().length >= 2,
  nome: (v) => v.trim().length >= 2,
  email: (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()),
  telefono: (v) => v.replace(/[^\d]/g, "").length >= 8,
};
const FIELDS = Object.keys(rules) as Field[];

const fields: {
  name: Field;
  label: string;
  error: string;
  type?: string;
  inputMode?: "email" | "tel";
  autoComplete: string;
}[] = [
  {
    name: "azienda",
    label: "Nome azienda",
    error: "Scrivi il nome dell'azienda.",
    autoComplete: "organization",
  },
  {
    name: "nome",
    label: "Nome e cognome",
    error: "Scrivi il tuo nome, così sappiamo chi cercare.",
    autoComplete: "name",
  },
  {
    name: "email",
    label: "Email",
    error: "Controlla l'email (es. nome@azienda.it).",
    type: "email",
    inputMode: "email",
    autoComplete: "email",
  },
  {
    name: "telefono",
    label: "Telefono",
    error: "Serve un numero valido: ti chiamiamo lì.",
    type: "tel",
    inputMode: "tel",
    autoComplete: "tel-national",
  },
];

/** The short project request form (hero and final section), with its thank-you panel. */
export function LeadForm({ id, title, sub }: { id: "hero" | "final"; title: string; sub: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, boolean>>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ firstName: string; wa: string } | null>(null);
  const started = useRef(false);

  const value = (n: Field) => (form.current?.elements.namedItem(n) as HTMLInputElement).value;
  const check = (n: Field) => {
    const ok = rules[n](value(n));
    setErrors((e) => ({ ...e, [n]: !ok }));
    return ok;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const el = form.current!;
    if ((el.elements.namedItem("website") as HTMLInputElement).value) return;
    const bad = FIELDS.filter((n) => !check(n));
    if (bad.length) {
      (el.elements.namedItem(bad[0]) as HTMLInputElement).focus();
      return;
    }
    setBusy(true);
    const d: Record<string, string> = {
      azienda: value("azienda").trim(),
      nome: value("nome").trim(),
      email: value("email").trim(),
      telefono: "+39 " + value("telefono").trim(),
      modulo: id,
      pagina: location.href.split("?")[0],
      inviato: new Date().toISOString(),
      ...answers,
      ...readUtm(),
    };
    const summary =
      `Ciao, sono ${d.nome} di ${d.azienda}. Vorrei ricevere il progetto di Touris, il gestionale per tour operator.\nTelefono: ${d.telefono}\nEmail: ${d.email}` +
      (d.partenze ? `\nPartenze in alta stagione: ${d.partenze}` : "") +
      (d.problema ? `\nCosa ci fa perdere più tempo: ${d.problema}` : "");
    let sent = false;
    if (FORM_ENDPOINT) {
      try {
        const r = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(d),
        });
        sent = r.ok;
      } catch {}
    }
    const wa = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(summary)}`;
    try {
      window.fbq?.("track", "Lead", { content_name: "Call conoscitiva tour operator" });
    } catch {}
    track("lead_submit", { form: id, endpoint: sent });
    setDone({ firstName: d.nome.split(" ")[0], wa });
    // after the thank-you panel is drawn
    requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "center" }));
    if (!FORM_ENDPOINT || !sent) window.open(wa, "_blank", "noopener");
  };

  return (
    <form
      ref={form}
      className="fcard lead"
      noValidate
      autoComplete="on"
      onSubmit={onSubmit}
      onInput={() => {
        if (!started.current) {
          started.current = true;
          track("lead_start", { form: id });
        }
      }}
    >
      {done ? (
        <div className="done" role="status">
          <div className="ok">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1DAA61"
              strokeWidth="3"
              aria-hidden="true"
            >
              <path d="M5 12l5 5L20 7" />
            </svg>
          </div>
          <h3>Fatto, {done.firstName}!</h3>
          <p>Cosa succede adesso:</p>
          <ol>
            <li>
              Ti chiamiamo entro pochi minuti negli orari d&apos;ufficio per fissare giorno e ora.
            </li>
            <li>Se decidi con un socio, invitalo alla call.</li>
            <li>Tieni a portata di mano le liste o i fogli che usate oggi.</li>
          </ol>
          <a className="btn wa block" href={done.wa} target="_blank" rel="noopener">
            Preferisci scriverci? WhatsApp
          </a>
        </div>
      ) : (
        <>
          <h2>{title}</h2>
          <p className="fsub">{sub}</p>
          <p className="fbandi">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18M12 3l9 5H3z" />
            </svg>
            <span>
              <b>Progetti su misura da 5.000 €.</b> Verifichiamo anche bandi e finanziamenti
              disponibili.
            </span>
          </p>
          {fields.map((f) => {
            const inputId = `f-${id}-${f.name === "azienda" ? "az" : f.name === "telefono" ? "tel" : f.name}`;
            const err = !!errors[f.name];
            const input = (
              <input
                id={inputId}
                name={f.name}
                type={f.type}
                inputMode={f.inputMode}
                autoComplete={f.autoComplete}
                required
                aria-invalid={f.name in errors ? err : undefined}
                aria-describedby={err ? `${inputId}-err` : undefined}
                onBlur={(e: FocusEvent<HTMLInputElement>) => e.target.value && check(f.name)}
                onInput={() => errors[f.name] && check(f.name)}
              />
            );
            return (
              <div key={f.name} className={err ? "fld err" : "fld"}>
                <label htmlFor={inputId}>{f.label}</label>
                {f.name === "telefono" ? (
                  <div className="tel">
                    <span>+39</span>
                    {input}
                  </div>
                ) : (
                  input
                )}
                <span className="em" id={`${inputId}-err`}>
                  {f.error}
                </span>
              </div>
            );
          })}
          <div className="hp" aria-hidden="true">
            <label>
              Non compilare
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <p className="legal">
            Tutti i campi sono obbligatori. Inviando il modulo dichiari di aver letto e compreso la{" "}
            <Link href="/privacy" target="_blank" rel="noopener">
              privacy policy
            </Link>
            .
          </p>
          <button className={busy ? "btn busy block" : "btn block"} type="submit" disabled={busy}>
            <span className="spin" aria-hidden="true"></span>
            <span>Ricevi il tuo progetto</span>
            <Arrow />
          </button>
        </>
      )}
    </form>
  );
}
