import { useTranslations } from "next-intl";
import { Briefcase, ChevronRight, UserPlus } from "@/components/icons";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section";
import { StepNumber } from "@/components/ui/step-number";
import { Link } from "@/i18n/navigation";

type Item = { title: string; text: string };

/** "How it works" for partner agencies: three steps, then the two ways of working together. */
export function PartnerHow() {
  const t = useTranslations("Home.how");
  const steps = t.raw("steps") as Item[];
  const modes = t.raw("modes") as Item[];
  return (
    <Section tone="mist" id="come-funziona">
      <Container>
        <SectionHeading kicker={t("kicker")} title={t("title")} />
        <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
          {steps.map((step, i) => (
            <li key={step.title}>
              <StepNumber n={i + 1} />
              <h3 className="mt-5 text-19 leading-1.3 font-semibold text-sg">{step.title}</h3>
              <p className="mt-2.5 text-16 leading-1.7 text-ink/70">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {modes.map((mode, i) => {
            const Icon = i === 0 ? UserPlus : Briefcase;
            return (
              <div key={mode.title} className="rounded-20 border border-sg/10 bg-white px-7 py-8 md:px-8">
                <h3 className="flex items-center gap-3 text-19 font-semibold text-sg">
                  <span className="grid size-10 flex-none place-items-center rounded-10 bg-ai/10 text-sand-ink">
                    <Icon size={19} strokeWidth={2} aria-hidden="true" />
                  </span>
                  {mode.title}
                </h3>
                <p className="mt-4 text-16 leading-1.7 text-ink/70">{mode.text}</p>
              </div>
            );
          })}
        </div>
        <Link
          href="/agenzie-partner"
          className="mt-9 inline-flex items-center gap-1 text-16 font-semibold text-sg underline-offset-4 hover:underline"
        >
          {t("more")}
          <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      </Container>
    </Section>
  );
}
