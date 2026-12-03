/* eslint-disable @next/next/no-img-element -- same markup as the original page */
import { Poppins } from "next/font/google";
import Link from "next/link";
import { PageEffects } from "./effects";
import { ExitPopup } from "./exit-popup";
import { Arrow, Avatar, Stars } from "./icons";
import { LeadForm, WA_NUMBER } from "./lead-form";
import { TourisLockup } from "./logos";
import { InterviewVideo } from "./interview-video";
import { DayVideo } from "./video";
import "./style.css";

// the original's Poppins, with the 700 weight the site's own font does not load
const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-tp",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

const IMG = "/images/gestionale-tour-operator";

const bulletIcon = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "#fff",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const check = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    aria-hidden="true"
  >
    <path d="M5 12l5 5L20 7" />
  </svg>
);

/** One customer with their awards, in the scrolling row under the hero. */
function AwardGroup({ customer }: { customer: "fundallas" | "beavita" }) {
  return customer === "fundallas" ? (
    <div className="aw">
      <img
        className="aw-l"
        src={`${IMG}/logo-fundallas.webp`}
        alt="FunDallas Tours"
        width="190"
        height="46"
      />
      <span className="aw-bs">
        <img
          className="aw-b"
          src={`${IMG}/award-fareharbor-2026.webp`}
          alt="FareHarbor Pinnacle Experience Award 2026"
          width="76"
          height="76"
        />
        <img
          className="aw-b"
          src={`${IMG}/award-tripadvisor-2025.webp`}
          alt="Tripadvisor Travelers' Choice Awards 2025"
          width="76"
          height="76"
        />
        <img
          className="aw-b"
          src={`${IMG}/award-tripadvisor-2024.webp`}
          alt="Tripadvisor Travelers' Choice Awards 2024"
          width="76"
          height="76"
        />
      </span>
      <span>
        FareHarbor Pinnacle
        <br />
        Experience Award 2026
        <br />
        Tripadvisor Travelers&apos;
        <br />
        Choice 2025 e 2024
      </span>
    </div>
  ) : (
    <div className="aw">
      <img
        className="aw-l"
        src={`${IMG}/logo-beavita.webp`}
        alt="BeaVita Tours"
        width="150"
        height="49"
      />
      <span className="aw-bs">
        <img
          className="aw-b"
          src={`${IMG}/award-tripadvisor-2025.webp`}
          alt="Tripadvisor Travelers' Choice Awards 2025"
          width="76"
          height="76"
        />
        <img
          className="aw-b"
          src={`${IMG}/award-viator.webp`}
          alt="Viator Badge of Excellence"
          width="76"
          height="76"
        />
      </span>
      <span>
        Tripadvisor Travelers&apos;
        <br />
        Choice Awards 2025
        <br />
        Viator Badge of Excellence
      </span>
    </div>
  );
}

/**
 * Landing page "Il gestionale per il tuo tour operator" for the Meta campaigns: the standalone
 * page rebuilt as it was, with no site navbar or footer (only its own small footer).
 */
export function GestionaleLanding() {
  return (
    <div className={`gto ${poppins.variable}`} lang="it">
      <main id="contenuto" tabIndex={-1} style={{ outline: "none" }}>
        {/* HERO */}
        <section className="hero">
          <div className="wrap">
            <div className="brandrow">
              <TourisLockup tourisHeight={40} galileiHeight={30} gradientId="tg-h" />
              <span className="bdiv" aria-hidden="true"></span>
              <small className="ptag">
                il gestionale per tour operator, <br />
                adattato a come lavori tu
              </small>
              {/* smartphones only */}
              <span className="msole">
                <img
                  src={`${IMG}/partner-24-ore-bianco.webp`}
                  alt="Partner 24 ORE"
                  width="800"
                  height="249"
                />
              </span>
            </div>
            <div className="hgrid">
              <div>
                <div className="trustline">
                  <span className="avs" aria-hidden="true">
                    <Avatar src="avatar-usa.webp" flag="usa" size={48} />
                    <Avatar src="avatar-italia-1.webp" flag="italy" size={48} />
                    <Avatar src="avatar-italia-2.webp" flag="italy" size={48} fade />
                    <span className="av more">
                      <span className="ph">
                        <b>26</b>
                        <small>città</small>
                      </span>
                    </span>
                  </span>
                  <span className="tl-txt">
                    <span className="st" role="img" aria-label="5 stelle">
                      <Stars size={13} />
                    </span>
                    <span>
                      Scelto ogni giorno da tour operator <br />
                      in Italia e negli Stati Uniti
                    </span>
                  </span>
                </div>
                <h1>
                  Il gestionale per il tuo <em className="sh">tour operator</em>
                </h1>
                <p className="h1sub">
                  Liste, autisti e clienti <b className="hl">al posto tuo</b>
                </p>
                <p className="sub">
                  Finalmente tutto in un&apos;unica app, collegata al booking che usi già.
                </p>
                <ul className="bul">
                  <li>
                    <i>
                      <svg {...bulletIcon}>
                        <rect x="5" y="3" width="14" height="18" rx="2" />
                        <path d="M9 3v2h6V3M8.5 10h7M8.5 14h7M8.5 18h4" />
                      </svg>
                    </i>
                    <span>
                      <b>Ogni autista riceve il programma del giorno</b> la sera prima, aggiornato
                      al mattino
                    </span>
                  </li>
                  <li>
                    <i>
                      <svg {...bulletIcon}>
                        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 002 12v4c0 .6.4 1 1 1h2" />
                        <circle cx="7" cy="17" r="2" />
                        <path d="M9 17h6" />
                        <circle cx="17" cy="17" r="2" />
                      </svg>
                    </i>
                    <span>
                      <b>Autisti e mezzi in due clic</b>, con i posti controllati dal sistema
                    </span>
                  </li>
                  <li>
                    <i>
                      <svg {...bulletIcon}>
                        <rect x="7" y="2.5" width="10" height="19" rx="2.2" />
                        <path d="M11 18.5h2" />
                      </svg>
                    </i>
                    <span>
                      <b>Conferme e aggiornamenti dal telefono</b>: in ufficio lo vedi subito
                    </span>
                  </li>
                  <li>
                    <i>
                      <svg {...bulletIcon}>
                        <path d="M20 15a2 2 0 01-2 2H8l-4 4V5a2 2 0 012-2h12a2 2 0 012 2z" />
                        <path d="M12 6.8l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" />
                      </svg>
                    </i>
                    <span>
                      <b>Promemoria ai clienti su WhatsApp</b> e, dopo il tour, l&apos;invito a
                      lasciare una recensione
                    </span>
                  </li>
                </ul>
              </div>
              <div id="prenota">
                <LeadForm
                  id="hero"
                  title="Ricevi il progetto del tuo gestionale in 48 ore"
                  sub="Un'ora di call gratuita per capire come lavori. Poi ti mandiamo il progetto, con prezzo e tempi."
                />
              </div>
            </div>
          </div>
        </section>

        {/* PROOF STRIP */}
        <section className="pstrip" aria-label="Chi ci ha scelto">
          <div className="wrap">
            <div className="ps-row">
              <div className="ps-partner">
                <div className="pp-txt">
                  <span className="pp-k">Partner 24 ORE · 2026</span>
                  <h3>
                    Business Partner del <em className="shl">Sole 24 ORE</em>
                  </h3>
                  <p>
                    Per il 2026 Studio Galilei è tra i Business Partner del network del Gruppo 24
                    Ore, al fianco delle imprese italiane che vogliono lavorare con sistemi su
                    misura.
                  </p>
                </div>
                <span className="pp-logo">
                  <img
                    src={`${IMG}/partner-24-ore.webp`}
                    alt="Partner 24 ORE"
                    width="800"
                    height="249"
                  />
                </span>
              </div>
              <div className="ps-stat">Si collega al booking che usi già, senza cambiarlo</div>
              <div className="ps-stat">Tour in 26 città, gestiti da un unico gestionale</div>
            </div>
          </div>
        </section>
        <section className="awards" aria-label="Premi dei nostri clienti">
          <div className="wrap">
            <p className="aw-t">Ci scelgono tour operator premiati</p>
            <div className="aw-wrap">
              <div className="mq">
                <div className="mq-track">
                  <AwardGroup customer="fundallas" />
                  <AwardGroup customer="beavita" />
                  {/* second copy for the seamless loop of the scrolling row */}
                  <div className="mq-dup" aria-hidden="true">
                    <AwardGroup customer="fundallas" />
                    <AwardGroup customer="beavita" />
                  </div>
                </div>
              </div>
              <div className="aw tp">
                <img
                  src={`${IMG}/trustpilot.webp`}
                  alt="Trustpilot, 5 stelle: recensioni dei tour operator che ci scelgono"
                  width="150"
                  height="77"
                />
              </div>
            </div>
          </div>
        </section>

        {/* VIDEO */}
        <section className="band">
          <div className="wrap vgrid">
            <div className="rv">
              <h2>
                La tua giornata con Touris, <em className="shl">in 40 secondi</em>
              </h2>
              <p className="lead" style={{ marginLeft: 0 }}>
                Una giornata vera di un tour operator, dentro il software: dalla sera prima a quando
                l&apos;autista parte.
              </p>
              <a className="btn" href="#prenota" data-cta="video" style={{ marginTop: 10 }}>
                Ricevi il tuo progetto
                <Arrow />
              </a>
            </div>
            <figure className="vbox rv d1">
              <DayVideo />
            </figure>
          </div>
        </section>

        {/* FEATURES */}
        <section className="band pale">
          <div className="wrap">
            <div className="center rv">
              <h2>
                Tre cose che <em className="shl">smetti di fare</em>
              </h2>
            </div>
            <div className="feat">
              <div className="fc rv">
                <span className="n">01</span>
                <h3>Le liste di domani partono da sole, la sera prima.</h3>
                <div className="mock">
                  <div className="card ui">
                    <div className="r">
                      <b className="t">Liste di domani</b>
                      <span className="pill p-ok">13 su 13 inviate</span>
                    </div>
                    <div className="r">
                      <span>Marco R. | Dolomiti, 8 pax</span>
                      <span className="pill p-sent">PDF v2</span>
                    </div>
                    <div className="r">
                      <span>Luca B. | Murano e Burano, 21 pax</span>
                      <span className="pill p-sent">PDF v1</span>
                    </div>
                    <div className="r">
                      <span>Invio automatico</span>
                      <b className="t">ore 19:00</b>
                    </div>
                  </div>
                </div>
              </div>
              <div className="fc rv d1">
                <span className="n">02</span>
                <h3>L&apos;autista conferma con un tocco. Tu lo vedi subito.</h3>
                <div className="mock">
                  <div className="phone">
                    <div className="scr ui">
                      <div style={{ fontSize: 11, color: "var(--soft)" }}>
                        Ciao Marco, domani hai
                      </div>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 15,
                          color: "var(--blu)",
                          marginBottom: 6,
                        }}
                      >
                        07:30 Dolomiti
                      </div>
                      <div style={{ fontSize: 12, color: "var(--soft)" }}>
                        Piazzale Roma, uscita bus | 8 passeggeri
                      </div>
                      <span className="cbtn">Confermato ✓</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="fc rv d2">
                <span className="n">03</span>
                <h3>Il cliente riceve il promemoria. Nessuno deve ricordarselo.</h3>
                <div className="mock">
                  <div className="card">
                    <div className="wa-head">
                      <i></i>WhatsApp | messaggio automatico
                    </div>
                    <div className="wa-msg">
                      Ciao Anna! Domani alle 7:30 ti aspettiamo a Piazzale Roma, uscita bus, per il
                      tour Dolomiti e Lago di Braies. A domani!<small>18:02 ✓✓</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="dots" id="fdots" aria-hidden="true">
              <i className="on"></i>
              <i></i>
              <i></i>
            </div>
            <div className="xtra rv">
              <div className="xh">
                <span className="plus" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
                <b>E tante altre funzioni, costruite sulle tue esigenze</b>
              </div>
              <div className="mchips">
                <i>{check}Dashboard della giornata</i>
                <i>{check}Calendario e posti</i>
                <i>{check}Analisi di prenotazioni e tour</i>
                <i>{check}Recensioni e QR</i>
                <i className="you">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  quello che serve a te
                </i>
              </div>
            </div>
          </div>
        </section>

        {/* PROOF */}
        <section className="band">
          <div className="wrap">
            <div className="center rv">
              <h2>
                Te lo racconta <em className="shl">chi lo usa ogni giorno</em>{" "}
                <span className="stars" role="img" aria-label="5 stelle su 5">
                  <Stars size={22} />
                </span>
              </h2>
              <p className="lead">Cristiano, BeaVita Tours, Venezia.</p>
            </div>
            <div className="vids">
              <figure className="vc rv">
                <InterviewVideo />
                <figcaption>
                  <b>Cristiano, BeaVita Tours</b>
                  <span>Venezia | video di 4 minuti</span>
                </figcaption>
              </figure>
            </div>
            <div className="facts">
              <span>Collegato a FareHarbor</span>
              <span>Computer e telefono</span>
              <span>Rispondiamo in italiano e in inglese</span>
            </div>
          </div>
        </section>

        {/* FINAL */}
        <section className="band final">
          <div className="wrap fgrid">
            <div className="rv">
              <div className="fwho">
                <span className="avs" aria-hidden="true">
                  <Avatar src="avatar-usa.webp" flag="usa" size={56} />
                  <Avatar src="avatar-italia-1.webp" flag="italy" size={56} />
                </span>
                <span>
                  Hanno già cambiato
                  <br />
                  il modo di lavorare
                </span>
              </div>
              <h2>
                Fai come loro: smetti di perdere tempo e{" "}
                <em className="sh">pensa solo a crescere</em>
              </h2>
              <p className="alt">
                Preferisci scrivere?{" "}
                <a
                  href={`https://wa.me/${WA_NUMBER}?text=Ciao%2C%20ho%20visto%20il%20software%20per%20tour%20operator%20e%20vorrei%20saperne%20di%20pi%C3%B9.`}
                  target="_blank"
                  rel="noopener"
                >
                  Scrivici su WhatsApp
                </a>
              </p>
            </div>
            <div>
              <LeadForm
                id="final"
                title="Il tuo progetto, in 48 ore"
                sub="Lasciaci i tuoi contatti: ti chiamiamo per fissare l'ora di call."
              />
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span className="fbrand">
            <TourisLockup tourisHeight={30} galileiHeight={22} gradientId="tg-f" />
          </span>
          <span>
            Studio Galilei Srl | Via Francesco Baracca 81, 31035 Crocetta del Montello (TV) | P.IVA
            05642810260
          </span>
          <span>
            <Link href="/privacy">Privacy policy</Link>
          </span>
        </div>
      </footer>

      <ExitPopup />
      <PageEffects />
    </div>
  );
}
