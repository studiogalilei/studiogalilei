import { useLocale, useTranslations } from "next-intl";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Code,
  Cog,
  FileText,
  Scale,
  MessageSquare,
  Sparkles,
  Users,
} from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Mark } from "@/components/platform/mark";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { Burst } from "./burst";
import { Block, card, Heading } from "./home-cards";
import { ScrollToBooking } from "./scroll-to-booking";

/*
 * The home page in the order of getmuffin.io (8/12/2026, Dre: «studia la composizione
 * psicologica del sito di Muffin»): the promise with the product next to it, proof
 * (numbers, partners, logos that move), how simple it is, everything that is included,
 * the platform where clients and partners follow the work, then the invitation.
 */

const bold = {
  b: (chunks: React.ReactNode) => <strong className="font-semibold">{chunks}</strong>,
};

/* ---------- opening: the sentence on the left, a dashboard on a blue gradient ---------- */

const DASH = {
  it: {
    menu: ["Panoramica", "Richieste", "Preventivi", "Ordini", "Magazzino", "Fatture", "Clienti"],
    title: "Panoramica",
    sub: "Martedì, tutto il lavoro di oggi",
    kpis: [
      ["Richieste di oggi", "12", "+3 da ieri"],
      ["Preventivi da approvare", "4", "pronti dal sistema"],
      ["Ordini in consegna", "7", "2 in ritardo"],
      ["Fatture del mese", "38", "tutte controllate"],
    ],
    approve: "Da approvare",
    rows: [
      ["Preventivo 214", "Impianto elettrico, 3 sedi", "Approva"],
      ["Ordine 1187", "Consegna giovedì, 40 colli", "Approva"],
      ["Sollecito fattura 92", "Scaduta da 15 giorni", "Invia"],
    ],
    week: "Lavoro preparato dal sistema",
    days: ["L", "M", "M", "G", "V"],
    demo: "Dati dimostrativi",
  },
  en: {
    menu: ["Overview", "Requests", "Quotes", "Orders", "Stock", "Invoices", "Clients"],
    title: "Overview",
    sub: "Tuesday, all of today's work",
    kpis: [
      ["Requests today", "12", "+3 since yesterday"],
      ["Quotes to approve", "4", "prepared by the system"],
      ["Orders in delivery", "7", "2 running late"],
      ["Invoices this month", "38", "all checked"],
    ],
    approve: "To approve",
    rows: [
      ["Quote 214", "Electrical system, 3 sites", "Approve"],
      ["Order 1187", "Delivery Thursday, 40 parcels", "Approve"],
      ["Invoice reminder 92", "15 days overdue", "Send"],
    ],
    week: "Work prepared by the system",
    days: ["M", "T", "W", "T", "F"],
    demo: "Demo data",
  },
};

function Dashboard() {
  const d = DASH[useLocale() === "en" ? "en" : "it"];
  const bars = [46, 64, 58, 82, 70];
  return (
    <div
      aria-hidden="true"
      className="w-[46rem] overflow-hidden rounded-[14px] bg-white text-left shadow-[0_30px_60px_rgba(4,15,77,0.35)] select-none"
    >
      <div className="flex items-center gap-1.5 border-b border-line bg-mist px-4 py-2.5">
        <span className="size-2 rounded-full bg-ink/15" />
        <span className="size-2 rounded-full bg-ink/15" />
        <span className="size-2 rounded-full bg-ink/15" />
      </div>
      <div className="grid grid-cols-[9.5rem_1fr]">
        <div className="border-r border-line px-3 py-4">
          <p className="px-2 text-12 font-bold text-sg">Gestionale</p>
          <ul className="mt-4 space-y-0.5">
            {d.menu.map((item, i) => (
              <li
                key={item}
                className={cn(
                  "rounded-md px-2 py-1.5 text-12",
                  i === 0 ? "bg-pale font-semibold text-sg" : "text-ink/60",
                )}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-mist/60 p-5">
          <p className="text-17 font-semibold text-sg">{d.title}</p>
          <p className="text-11 text-ink/50">{d.sub}</p>
          <div className="mt-4 grid grid-cols-4 gap-2.5">
            {d.kpis.map(([label, value, note]) => (
              <div key={label} className="rounded-lg border border-line bg-white p-2.5">
                <p className="text-[10px] leading-tight text-ink/55">{label}</p>
                <p className="text-20 mt-1.5 font-semibold text-sg">{value}</p>
                <p className="text-[10px] text-ink/45">{note}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-[1.4fr_1fr] gap-2.5">
            <div className="rounded-lg border border-line bg-white p-3">
              <p className="text-12 font-semibold text-sg">{d.approve}</p>
              <ul className="mt-2 divide-y divide-line">
                {d.rows.map(([title, note, action]) => (
                  <li key={title} className="flex items-center justify-between gap-2 py-2">
                    <span>
                      <span className="block text-11 font-semibold text-ink/85">{title}</span>
                      <span className="block text-[10px] text-ink/50">{note}</span>
                    </span>
                    <span className="rounded-md bg-sg px-2 py-1 text-[10px] font-medium text-white">
                      {action}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-line bg-white p-3">
              <p className="text-12 font-semibold text-sg">{d.week}</p>
              <div className="mt-3 flex h-24 items-end gap-2">
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                  >
                    <div
                      className={cn("w-full rounded-sm", i === 3 ? "bg-sg" : "bg-[#9ccbff]")}
                      style={{ height: `${h}%` }}
                    />
                    <span className="text-[9px] text-ink/45">{d.days[i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 text-right text-[10px] text-ink/40">{d.demo}</p>
        </div>
      </div>
    </div>
  );
}

export function HeroBlue() {
  const t = useTranslations("Home.hero");
  const ticks = t.raw("ticks") as string[];
  return (
    <section className="pt-6 md:pt-10">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#061773_0%,#0a2391_35%,#194cde_70%,#5aa6f5_115%)] px-6 pt-12 pb-0 md:px-12 md:pt-16 lg:min-h-[36rem] lg:pb-16">
          {/* the soft, uneven glow of the model's orange card, in blue */}
          <div
            aria-hidden="true"
            className="absolute -top-40 -right-24 -z-1 size-[34rem] rounded-full bg-[#5aa6f5]/45 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-48 left-1/4 -z-1 size-[30rem] rounded-full bg-[#0689ff]/30 blur-[120px]"
          />
          <div className="relative max-w-[34rem] lg:w-[46%]">
            <h1 className="text-[2.1rem] leading-[1.12] font-semibold tracking-tight text-white md:text-[2.9rem]">
              {t("title")}
            </h1>
            <p className="mt-5 text-17 leading-1.7 text-white/80">{t("intro")}</p>
            <div className="mt-8 flex flex-wrap gap-3 max-sm:grid">
              <ScrollToBooking>
                <ButtonLink href="/contatti" variant="light" className="max-sm:w-full">
                  {t("companyCta")}
                </ButtonLink>
              </ScrollToBooking>
              <ButtonLink href="/agenzie-partner" variant="ghost-light" className="max-sm:w-full">
                {t("partnerCta")}
              </ButtonLink>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {ticks.map((tick) => (
                <li key={tick} className="flex items-center gap-2 text-14 text-white/85">
                  <span className="flex size-[18px] items-center justify-center rounded-full bg-white">
                    <Check size={12} strokeWidth={3} className="text-sg" aria-hidden="true" />
                  </span>
                  {tick}
                </li>
              ))}
            </ul>
          </div>
          {/* the product, bleeding off the card like the dashboard on getmuffin.io */}
          <div className="relative mt-10 -mr-6 h-[17rem] overflow-hidden md:-mr-12 md:h-[24rem] lg:absolute lg:top-16 lg:right-0 lg:bottom-0 lg:mt-0 lg:mr-0 lg:h-auto lg:w-[50%]">
            <div className="origin-top-left scale-[0.62] md:scale-[0.85] lg:scale-100">
              <Dashboard />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- proof: numbers, partners, logos that move ---------- */

const LOGOS = [
  { src: "sintesia", alt: "Sintesia", height: 30 },
  { src: "gr-box", alt: "GR Box", height: 30 },
  { src: "dan-ink", alt: "Dän Ink", height: 38 },
  { src: "beavita-tours", alt: "BeaVita Tours", height: 38 },
  { src: "vetreria-guarnieri", alt: "Vetreria Guarnieri", height: 48 },
  { src: "targa-racing", alt: "Targa Racing", height: 34 },
  { src: "marka", alt: "Marka, assistenza e vendita elettrodomestici", height: 24 },
  { src: "k01", alt: "K 01 Professional Diving Equipment", height: 30 },
  { src: "only-solutions", alt: "Only Solutions", height: 42 },
  { src: "fundallas-tours", alt: "FunDallas Tours", height: 34 },
];

function LogoRow({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul
      aria-hidden={duplicate || undefined}
      className={cn(
        "flex items-center gap-16 pr-16 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-6 motion-reduce:pr-0",
        duplicate && "motion-reduce:hidden",
      )}
    >
      {LOGOS.map((logo) => (
        <li key={logo.src} className="flex flex-none items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- small logos at their own height */}
          <img
            src={`/images/logos/${logo.src}.webp`}
            alt={duplicate ? "" : logo.alt}
            style={{ height: logo.height }}
            className="block w-auto opacity-80"
          />
        </li>
      ))}
    </ul>
  );
}

export function ProofBlock() {
  const t = useTranslations("Home.proof");
  const stats = t.raw("stats") as { value: string; label: string }[];
  return (
    <section className="pt-6">
      <Container>
        {/* the numbers over the rays, as on stripe.com */}
        <div className={cn(card, "overflow-hidden")}>
          <ul className="grid divide-line max-sm:divide-y sm:grid-cols-3 sm:divide-x">
            {stats.map((s) => (
              <li key={s.label} className="px-6 py-6 text-center md:py-8">
                <p className="text-[2rem] leading-1.1 font-semibold tracking-tight text-sg md:text-[2.4rem]">
                  {s.value}
                </p>
                <p className="mt-2 text-14 text-ink/60">{s.label}</p>
              </li>
            ))}
          </ul>
          <Burst className="h-[220px] border-t border-line md:h-[360px]" />
        </div>
        <p className="mt-14 text-center text-14 text-ink/55">{t("logos")}</p>
        <div className="group mt-6 overflow-hidden [mask-image:linear-gradient(90deg,#0000,#000_8%,#000_92%,#0000)] motion-reduce:[mask-image:none]">
          <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:w-auto">
            <LogoRow />
            <LogoRow duplicate />
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- how simple: three steps and the invitation ---------- */

const STEP_ICONS = [MessageSquare, FileText, Scale, Code];

export function StepsBlock() {
  const t = useTranslations("Home.how");
  const steps = t.raw("steps") as { title: string; text: string }[];
  return (
    <Block id="come-funziona">
      <div className={cn(card, "px-6 py-12 md:px-12 md:py-16")}>
        <div className="mx-auto max-w-[44rem] text-center">
          <Heading>{t.rich("title", bold)}</Heading>
          <p className="mt-4 text-16 leading-1.7 text-ink/70">{t("intro")}</p>
        </div>
        <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <li key={step.title} className="rounded-[18px] border border-line bg-mist p-7">
                <span className="flex size-11 items-center justify-center rounded-full bg-white shadow-[0_4px_12px_rgba(6,23,115,0.08)]">
                  <Icon size={20} strokeWidth={1.7} className="text-sg" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-19 leading-[1.3] font-semibold text-sg">
                  <span className="mr-1.5 text-ink/40">{i + 1}.</span>
                  {step.title}
                </h3>
                <p className="mt-2.5 text-15 leading-1.7 text-ink/70">{step.text}</p>
              </li>
            );
          })}
        </ol>
        <div className="mt-10 text-center">
          <ScrollToBooking>
            <ButtonLink href="/contatti">{t("cta")}</ButtonLink>
          </ScrollToBooking>
          <p className="mt-3 text-13 text-ink/55">{t("ctaNote")}</p>
        </div>
      </div>
    </Block>
  );
}

/* ---------- everything included, finanza agevolata as well ---------- */

const PIECES = [
  { key: "software", icon: Code, it: "/gestionale-su-misura", en: "/servizi/sviluppo-software" },
  {
    key: "automation",
    icon: Cog,
    it: "/automazione-processi-aziendali",
    en: "/servizi/intelligenza-artificiale",
  },
  {
    key: "agents",
    icon: Sparkles,
    it: "/agenti-ai-per-aziende",
    en: "/servizi/intelligenza-artificiale",
  },
  { key: "funding", icon: Scale, it: "/guide/bandi-software-ai", en: "/contatti" },
] as const;

export function EcosystemBlock() {
  const t = useTranslations("Home.ecosystem");
  const locale = useLocale() === "en" ? "en" : "it";
  return (
    <Block>
      <p className="text-13 font-semibold tracking-[.08em] text-sand-ink uppercase">
        {t("kicker")}
      </p>
      <div className="mt-3">
        <Heading>{t.rich("title", bold)}</Heading>
      </div>
      <p className="mt-3 max-w-[42rem] text-16 leading-1.7 text-ink/70">{t("intro")}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {PIECES.map(({ key, icon: Icon, ...href }) => (
          <Link
            key={key}
            href={href[locale]}
            className={cn(
              card,
              "group relative p-7 transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(6,23,115,0.09)] md:p-8",
            )}
          >
            <Icon size={32} strokeWidth={1.5} className="text-sg" aria-hidden="true" />
            <ArrowUpRight
              size={18}
              className="absolute top-8 right-8 text-ink/35 transition-colors group-hover:text-sg"
              aria-hidden="true"
            />
            <h3 className="mt-5 text-19 leading-[1.3] font-semibold text-sg">{t(`${key}.name`)}</h3>
            <p className="mt-2.5 text-15 leading-1.7 text-ink/70">{t(`${key}.text`)}</p>
          </Link>
        ))}
      </div>
    </Block>
  );
}

/* ---------- the platform where clients and partners follow the work ---------- */

const PLATFORM = {
  it: {
    menu: [
      "Progetti",
      "Clienti",
      "Attività",
      "Vendite",
      "Contabilità",
      "Team e Partner",
      "Documenti",
    ],
    tabs: ["Tutti", "Pianificazione", "In corso", "Completato"],
    head: ["Progetto", "Stato", "Prossimo passo"],
    rows: [
      ["Gestionale commesse", "Officina meccanica", "In corso", "Prova con il magazzino", 62],
      [
        "Agente AI per i preventivi",
        "Impianti elettrici",
        "In corso",
        "Approvazione dei testi",
        80,
      ],
      ["Portale ordini", "Distribuzione alimentare", "Pianificazione", "Analisi dei listini", 18],
      ["App per gli autisti", "Trasporti", "Completato", "Consegnato e in uso", 100],
    ],
    demo: "Dati dimostrativi",
  },
  en: {
    menu: [
      "Projects",
      "Clients",
      "Activities",
      "Sales",
      "Accounting",
      "Team and Partners",
      "Documents",
    ],
    tabs: ["All", "Planning", "In progress", "Completed"],
    head: ["Project", "Status", "Next step"],
    rows: [
      ["Job management software", "Machine shop", "In progress", "Test with the warehouse", 62],
      ["AI agent for quotes", "Electrical systems", "In progress", "Approving the texts", 80],
      ["Ordering portal", "Food distribution", "Planning", "Price list analysis", 18],
      ["Drivers app", "Transport", "Completed", "Delivered and in use", 100],
    ],
    demo: "Demo data",
  },
};

function PlatformScreen() {
  const p = PLATFORM[useLocale() === "en" ? "en" : "it"];
  return (
    <div
      aria-hidden="true"
      className="w-[52rem] overflow-hidden rounded-[14px] border border-line bg-white text-left shadow-[0_20px_50px_rgba(6,23,115,0.12)] select-none"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="flex items-center gap-2 text-14 font-semibold text-sg">
          <Mark className="h-5 w-auto text-sg" />
          Platform
        </span>
        <span className="size-6 rounded-full bg-pale" />
      </div>
      <div className="grid grid-cols-[11rem_1fr]">
        <div className="border-r border-line bg-mist/60 px-3 py-5">
          <p className="px-2 text-13 font-semibold text-sg">StudioGalilei</p>
          <ul className="mt-4 space-y-0.5">
            {p.menu.map((item, i) => (
              <li
                key={item}
                className={cn(
                  "rounded-md px-2 py-1.5 text-12",
                  i === 0 ? "bg-pale font-medium text-sg" : "text-ink/65",
                )}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6">
          <p className="text-22 font-normal text-sg">{p.menu[0]}</p>
          <div className="mt-4 flex gap-5 border-b border-line text-12">
            {p.tabs.map((tab, i) => (
              <span
                key={tab}
                className={cn(
                  "pb-2",
                  i === 0 ? "border-b-2 border-sg font-medium text-sg" : "text-ink/55",
                )}
              >
                {tab}
              </span>
            ))}
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-line">
            <div className="grid grid-cols-[1.6fr_0.8fr_1.2fr] bg-mist px-4 py-2 text-[10px] font-semibold tracking-wide text-ink/50 uppercase">
              {p.head.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
            {p.rows.map(([name, client, state, next, value]) => {
              const pct = Number(value);
              return (
                <div
                  key={name as string}
                  className="grid grid-cols-[1.6fr_0.8fr_1.2fr] items-center border-t border-line px-4 py-3"
                >
                  <span>
                    <span className="block text-12 font-semibold text-sg">{name}</span>
                    <span className="block text-[10px] text-ink/50">{client}</span>
                    <span className="mt-1.5 block h-1 w-32 rounded-full bg-pale">
                      <span className="block h-1 rounded-full bg-sg" style={{ width: `${pct}%` }} />
                    </span>
                  </span>
                  <span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-medium",
                        pct === 100
                          ? "bg-[#e6f4ec] text-platform-green"
                          : pct < 30
                            ? "bg-mist text-ink/60"
                            : "bg-pale text-sg",
                      )}
                    >
                      {state}
                    </span>
                  </span>
                  <span className="text-11 text-ink/70">{next}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-right text-[10px] text-ink/40">{p.demo}</p>
        </div>
      </div>
    </div>
  );
}

export function PlatformBlock() {
  const t = useTranslations("Home.platformBlock");
  const points = t.raw("points") as { title: string; text: string }[];
  return (
    <Block>
      <div className={cn(card, "overflow-hidden")}>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="px-7 py-10 md:px-12 md:py-14">
            <p className="text-13 font-semibold tracking-[.08em] text-sand-ink uppercase">
              {t("kicker")}
            </p>
            <div className="mt-3">
              <Heading>{t.rich("title", bold)}</Heading>
            </div>
            <p className="mt-4 text-16 leading-1.7 text-ink/70">{t("intro")}</p>
            <ul className="mt-7 space-y-5">
              {points.map((pt, i) => {
                const Icon = i === 0 ? Briefcase : i === 1 ? Users : FileText;
                return (
                  <li key={pt.title} className="flex gap-4">
                    <Icon
                      size={22}
                      strokeWidth={1.6}
                      className="mt-0.5 flex-none text-sg"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-16 font-semibold text-sg">{pt.title}</span>
                      <span className="mt-1 block text-15 leading-1.65 text-ink/70">{pt.text}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="relative h-[19rem] overflow-hidden bg-[linear-gradient(160deg,#eef1fa,#dbeafe)] md:h-[26rem] lg:h-auto">
            <div className="absolute top-10 left-8 origin-top-left scale-[0.6] md:top-14 md:left-12 md:scale-[0.8] lg:scale-[0.82]">
              <PlatformScreen />
            </div>
          </div>
        </div>
      </div>
    </Block>
  );
}

/* ---------- the invitation, right after ---------- */

export function CtaBand() {
  const t = useTranslations("Home.ctaBand");
  return (
    <Block>
      <div className="relative isolate overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#061773_0%,#0a2391_45%,#194cde_100%)] px-7 py-12 text-center md:px-12 md:py-16">
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/2 -z-1 size-[30rem] -translate-x-1/2 rounded-full bg-[#5aa6f5]/35 blur-[110px]"
        />
        <h2 className="mx-auto max-w-[40rem] text-[1.75rem] leading-[1.2] font-semibold tracking-tight text-white md:text-[2.25rem]">
          {t("title")}
        </h2>
        <p className="mx-auto mt-4 max-w-[36rem] text-16 leading-1.7 text-white/80">{t("text")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 max-sm:grid">
          <ScrollToBooking>
            <ButtonLink href="/contatti" variant="light" className="max-sm:w-full">
              {t("cta")}
            </ButtonLink>
          </ScrollToBooking>
          <ButtonLink href="/agenzie-partner" variant="ghost-light" className="max-sm:w-full">
            {t("partner")}
          </ButtonLink>
        </div>
      </div>
    </Block>
  );
}

/* ---------- the two audiences ---------- */

type Audience = { tag: string; title: string; text: string; checks: string[]; cta: string };

export function AudiencesBlock() {
  const t = useTranslations("Home.how");
  const audiences = t.raw("audiences") as Audience[];
  return (
    <Block>
      <Heading>{t.rich("audiencesTitle", bold)}</Heading>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {audiences.map((a, i) => {
          const button = (
            <ButtonLink
              href={i === 0 ? "/contatti" : "/agenzie-partner"}
              variant={i === 0 ? "primary" : "outline"}
              className="w-full justify-center"
            >
              {a.cta}
            </ButtonLink>
          );
          return (
            <div key={a.title} className={cn(card, "flex flex-col p-7 md:p-9")}>
              <span className="inline-flex w-fit rounded-full bg-pale px-3 py-1 text-13 font-medium text-sg">
                {a.tag}
              </span>
              <h3 className="mt-5 text-22 leading-[1.25] font-semibold text-sg">{a.title}</h3>
              <p className="mt-3 text-15 leading-1.7 text-ink/70">{a.text}</p>
              <ul className="mt-6 space-y-3.5">
                {a.checks.map((check) => (
                  <li key={check} className="flex gap-3 text-15 leading-[1.6] text-ink/75">
                    <Check
                      size={19}
                      strokeWidth={2}
                      className="mt-0.5 flex-none text-sg"
                      aria-hidden="true"
                    />
                    {check}
                  </li>
                ))}
              </ul>
              <div className="mt-8 md:mt-auto md:pt-8">
                {i === 0 ? <ScrollToBooking>{button}</ScrollToBooking> : button}
              </div>
            </div>
          );
        })}
      </div>
    </Block>
  );
}
