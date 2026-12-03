"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "./icons";
import { answers, goToForm, track } from "./tracking";

const questions = [
  {
    key: "partenze",
    step: "Prima di andare, 2 domande",
    title: "Scopriamo se fa per te",
    text: "Quante partenze gestite in un giorno di alta stagione?",
    options: [
      ["1-4", "Da 1 a 4"],
      ["5-15", "Da 5 a 15"],
      ["16-40", "Da 16 a 40"],
      ["40+", "Più di 40"],
    ],
  },
  {
    key: "problema",
    step: "Ultima domanda",
    title: "Cosa vi fa perdere più tempo?",
    options: [
      ["Liste passeggeri", "Preparare e mandare le liste"],
      ["Autisti e mezzi", "Organizzare autisti e mezzi"],
      ["Messaggi ai clienti", "Avvisare i clienti"],
      ["Tutto insieme", "Un po' tutto"],
    ],
  },
] as const;

/** Exit popup: desktop only, once per session, when the pointer leaves through the top. */
export function ExitPopup() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(pointer:fine)").matches) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem("sg_exit") === "1";
    } catch {}
    const onOut = (e: MouseEvent) => {
      if (seen || e.relatedTarget || e.clientY > 0 || scrollY <= 300) return;
      seen = true;
      try {
        sessionStorage.setItem("sg_exit", "1");
      } catch {}
      setOpen(true);
      track("exit_popup");
    };
    document.addEventListener("mouseout", onOut);
    return () => document.removeEventListener("mouseout", onOut);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // each step starts on its first choice (the original left the focus on a hidden button)
  useEffect(() => {
    if (open) dialog.current?.querySelector<HTMLElement>(".opt, #ovgo")?.focus();
  }, [open, step]);

  if (!open) return null;
  const q = questions[step];
  return (
    <div
      className="ov"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ovt"
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      <div className="dlg" ref={dialog}>
        <button className="x" type="button" aria-label="Chiudi" onClick={() => setOpen(false)}>
          ×
        </button>
        {q ? (
          <div>
            <p className="qstep">{q.step}</p>
            <h3 id="ovt">{q.title}</h3>
            {"text" in q && <p>{q.text}</p>}
            <div className="opts">
              {q.options.map(([v, label]) => (
                <button
                  key={v}
                  className="opt"
                  type="button"
                  onClick={() => {
                    answers[q.key] = v;
                    setStep(step + 1);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <h3 id="ovt">Allora ha senso parlarne</h3>
            <p>
              Lasciaci i contatti: ti chiamiamo per fissare l&apos;ora di call e in 48 ore ricevi il
              progetto.
            </p>
            <a
              className="btn block"
              href="#prenota"
              id="ovgo"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                goToForm("ovgo");
              }}
            >
              Lascio i miei contatti
              <Arrow />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
