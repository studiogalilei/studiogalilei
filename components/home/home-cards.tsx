import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { CaseScreen } from "@/components/case-studies/case-screen";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  ChevronRight,
  Code,
  Cog,
  FileText,
  Sparkles,
  MessageSquare,
  Users,
} from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { ScrollToBooking } from "./scroll-to-booking";

/*
 * The home page as one system (8/12/2026, Dre: «abbastanza disordinato», with miles-and-more.com
 * as the model): one pale ground, every block a white card with the same radius and shadow,
 * every heading the same size with its key words in bold, the same small tag above a title.
 */

export const card = "rounded-[24px] bg-white shadow-[0_12px_24px_rgba(6,23,115,0.05)]";
const linkCard = cn(
  card,
  "transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(6,23,115,0.09)]",
);

/** A section heading: one size everywhere, the key words in bold. */
export function Heading({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="text-[1.75rem] leading-[1.2] font-normal tracking-tight text-sg md:text-[2.25rem]"
    >
      {children}
    </h2>
  );
}

const bold = {
  b: (chunks: React.ReactNode) => <strong className="font-semibold">{chunks}</strong>,
};

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-pale px-3 py-1 text-13 font-medium text-sg">
      {children}
    </span>
  );
}

/** Space between the blocks of the home page: the same everywhere. */
export function Block({
  children,
  id,
  className,
}: {
  children: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-28 pt-16 md:pt-24", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function HeroCard() {
  const t = useTranslations("Home.hero");
  const facts = t.raw("facts") as { value: string; label: string }[];
  return (
    <section className="pt-6 md:pt-10">
      <Container>
        <div
          className={cn(
            card,
            "grid grid-cols-1 gap-8 p-4 md:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12",
          )}
        >
          <div className="flex flex-col justify-center px-3 pt-5 pb-2 md:px-6 lg:order-2 lg:py-10 lg:pr-10 lg:pl-0">
            <div>
              <Tag>{t("tag")}</Tag>
            </div>
            <h1 className="mt-5 text-[2rem] leading-[1.15] font-normal tracking-tight text-sg md:text-[2.6rem]">
              {t.rich("title", bold)}
            </h1>
            <p className="mt-5 text-17 leading-1.7 text-ink/70">{t("intro")}</p>
            <div className="mt-8 flex flex-wrap gap-3 max-sm:grid">
              <ScrollToBooking>
                <ButtonLink href="/contatti" className="max-sm:w-full">
                  {t("companyCta")}
                </ButtonLink>
              </ScrollToBooking>
              <ButtonLink href="/agenzie-partner" variant="outline" className="max-sm:w-full">
                {t("partnerCta")}
              </ButtonLink>
            </div>
            <p className="mt-3 text-13 text-ink/55">{t("note")}</p>
            <dl className="mt-9 grid grid-cols-3 gap-x-5 border-t border-sg/10 pt-6">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 text-13 leading-[1.45] text-ink/60">{fact.label}</dt>
                  <dd className="text-16 leading-1.15 font-semibold whitespace-nowrap text-sg sm:text-[20px]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {/* a photograph, like the model's hero (8/12, Dre: «un'immagine clean per la home») */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-pale lg:order-1 lg:aspect-auto lg:min-h-[34rem]">
            <Image
              src="/images/home/ufficio-in-ordine.webp"
              alt={t("imageAlt")}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover object-[50%_60%]"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

const STEP_ICONS = [MessageSquare, FileText, Code];

type Audience = { tag: string; title: string; text: string; checks: string[]; cta: string };

export function PartnerBlock() {
  const t = useTranslations("Home.how");
  const steps = t.raw("steps") as { title: string; text: string }[];
  const audiences = t.raw("audiences") as Audience[];
  return (
    <>
      <Block id="come-funziona">
        <Heading>{t.rich("title", bold)}</Heading>
        <p className="mt-3 max-w-[40rem] text-16 leading-1.7 text-ink/70">{t("intro")}</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <li key={step.title} className={cn(card, "p-7")}>
                <Icon size={36} strokeWidth={1.5} className="text-sg" aria-hidden="true" />
                <h3 className="mt-5 text-19 leading-[1.3] font-semibold text-sg">
                  <span className="mr-1.5 text-ink/40">{i + 1}.</span>
                  {step.title}
                </h3>
                <p className="mt-2.5 text-15 leading-1.7 text-ink/70">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </Block>
      <Block>
        <Heading>{t.rich("audiencesTitle", bold)}</Heading>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {audiences.map((a, i) => {
            const Icon = i === 0 ? Briefcase : Users;
            const button = (
              <ButtonLink
                href={i === 0 ? "/contatti" : "/agenzie-partner"}
                variant={i === 0 ? undefined : "outline"}
                className="w-full justify-center"
              >
                {a.cta}
              </ButtonLink>
            );
            return (
              <div key={a.title} className={cn(card, "flex flex-col p-7 md:p-9")}>
                <div className="flex items-center gap-3">
                  <Icon size={22} strokeWidth={1.6} className="text-sg" aria-hidden="true" />
                  <Tag>{a.tag}</Tag>
                </div>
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
    </>
  );
}

const SERVICES = [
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
] as const;

export function ServicesBlock() {
  const t = useTranslations("Home.services");
  const locale = useLocale() === "en" ? "en" : "it";
  return (
    <Block>
      <Heading>{t.rich("title", bold)}</Heading>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {SERVICES.map(({ key, icon: Icon, ...href }) => (
          <Link key={key} href={href[locale]} className={cn(linkCard, "group relative p-7")}>
            <Icon size={36} strokeWidth={1.5} className="text-sg" aria-hidden="true" />
            <ArrowUpRight
              size={18}
              className="absolute top-7 right-7 text-ink/35 transition-colors group-hover:text-sg"
              aria-hidden="true"
            />
            <h3 className="mt-5 text-19 leading-[1.3] font-semibold text-sg">{t(`${key}.name`)}</h3>
            <p className="mt-2.5 text-15 leading-1.7 text-ink/70">{t(`${key}.short`)}</p>
          </Link>
        ))}
      </div>
    </Block>
  );
}

export function ProductsBlock() {
  const t = useTranslations("Home.products");
  return (
    <Block id="prodotti">
      <Heading>{t.rich("title", bold)}</Heading>
      <p className="mt-3 max-w-[40rem] text-16 leading-1.7 text-ink/70">{t("intro")}</p>
      <Link
        href="/touris/gestionale-tour-operator"
        className={cn(
          linkCard,
          "group mt-8 grid grid-cols-1 gap-6 p-4 md:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12",
        )}
      >
        <div className="overflow-hidden rounded-[18px] bg-sg">
          <Image
            src="/images/touris/9cca6baf5ad7.jpg"
            alt={t("alt")}
            width={1280}
            height={720}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
        <div className="flex flex-col justify-center px-3 pb-4 md:px-6 lg:py-8 lg:pr-10 lg:pl-0">
          <div>
            <Tag>{t("tag")}</Tag>
          </div>
          <h3 className="mt-4 text-[1.75rem] leading-[1.2] font-normal tracking-tight text-sg md:text-[2rem]">
            {t("name")}
          </h3>
          <p className="mt-4 text-16 leading-1.7 text-ink/70">{t("desc")}</p>
          <span className="mt-7 inline-flex items-center gap-1 text-16 font-semibold text-sg underline-offset-4 group-hover:underline">
            {t("link")}
            <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </Block>
  );
}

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

export function ClientsBlock() {
  const t = useTranslations("Home.clients");
  return (
    <Block>
      <Heading>{t.rich("heading", bold)}</Heading>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {LOGOS.map((logo) => (
          <li key={logo.src} className={cn(card, "flex h-24 items-center justify-center px-5")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small logos at their own height */}
            <img
              src={`/images/logos/${logo.src}.webp`}
              alt={logo.alt}
              style={{ height: logo.height }}
              className="block w-auto max-w-full object-contain opacity-85"
            />
          </li>
        ))}
      </ul>
    </Block>
  );
}

export function CasesBlock() {
  const t = useTranslations("Home.cases");
  return (
    <Block>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading>{t.rich("heading", bold)}</Heading>
        <Link
          href="/casi-studio"
          className="inline-flex items-center gap-1 text-15 font-semibold text-sg underline-offset-4 hover:underline"
        >
          {t("all")}
          <ChevronRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      </div>
      <Link
        href="/casi-studio/tour-operator"
        className={cn(
          linkCard,
          "group mt-8 grid grid-cols-1 gap-6 p-4 md:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12",
        )}
      >
        <div
          aria-hidden="true"
          className="relative h-[260px] overflow-hidden rounded-[18px] bg-pale md:h-[320px] [&>*]:pointer-events-none"
        >
          <CaseScreen screen="overview" />
        </div>
        <div className="flex flex-col justify-center px-3 pb-4 md:px-6 lg:py-8 lg:pr-10 lg:pl-0">
          <div>
            <Tag>{t("tag")}</Tag>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- the client's logo at its own size */}
          <img
            src="/images/logos/beavita-tours-esteso.webp"
            alt="BeaVita Tours"
            className="mt-5 block h-[34px] w-auto max-w-[60%] object-contain object-left"
          />
          <h3 className="mt-4 text-[1.5rem] leading-[1.25] font-normal tracking-tight text-sg md:text-[1.75rem]">
            {t("short")}
          </h3>
          <p className="mt-4 text-16 leading-1.7 text-ink/70">{t("text")}</p>
          <span className="mt-7 inline-flex items-center gap-1 text-16 font-semibold text-sg underline-offset-4 group-hover:underline">
            {t("readCase")}
            <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </Block>
  );
}
