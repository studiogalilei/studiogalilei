import { useLocale } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const TEXT = {
  it: {
    kicker: "Partner",
    title: "Lavoriamo insieme?",
    text: "In un'ora ci racconti che clienti hai e cosa ti chiedono, e ti diciamo come possiamo lavorare insieme. Poi scriviamo l'accordo, e partiamo da un cliente solo.",
    label: "Diventa partner",
  },
  en: {
    kicker: "Partners",
    title: "Shall we work together?",
    text: "In one hour you tell us about your clients and what they ask for, and we tell you how we can work together. Then we write the agreement and start with a single client.",
    label: "Become a partner",
  },
};

/** The home page's closing invitation to partner agencies. */
export function AgenciesBand() {
  const t = TEXT[useLocale() === "en" ? "en" : "it"];
  return (
    <section className="bg-white pt-4 pb-16 md:pb-24">
      <Container>
        <div className="grid gap-7 rounded-22 border border-sand-deep/40 bg-sand px-8 py-10 md:grid-cols-[1fr_auto] md:items-center md:px-14 md:py-12">
          <div className="max-w-[40rem]">
            <p className="mb-3 text-14 font-medium text-sand-ink">{t.kicker}</p>
            <h2 className="text-1.75rem leading-1.15 font-semibold -tracking-2 text-balance text-sg md:text-2.2rem">
              {t.title}
            </h2>
            <p className="mt-4 text-16 leading-1.7 text-ink/70">{t.text}</p>
          </div>
          <ButtonLink href="/agenzie-partner">{t.label}</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
