import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronRight } from "@/components/icons";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";

/** "Our products": the software we sell to a whole industry. Touris first (8/12/2026), more later. */
export function Products() {
  const t = useTranslations("Home.products");
  return (
    <Section id="prodotti">
      <Container>
        <SectionHeading kicker={t("kicker")} title={t("title")} intro={t("intro")} />
        <Link
          href="/touris/gestionale-tour-operator"
          className="group mt-12 grid overflow-hidden rounded-22 border border-sg/10 bg-white shadow-surface-2 transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 lg:grid-cols-[1.25fr_1fr]"
        >
          <div className="overflow-hidden bg-sg">
            <Image
              src="/images/touris/9cca6baf5ad7.jpg"
              alt={t("alt")}
              width={1280}
              height={720}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>
          <div className="flex flex-col justify-center px-7 py-9 md:px-10">
            <h3 className="text-1.75rem leading-1.15 font-semibold -tracking-2 text-sg">{t("name")}</h3>
            <p className="mt-4 text-16 leading-1.7 text-ink/70">{t("desc")}</p>
            <span className="mt-7 inline-flex items-center gap-1 text-16 font-semibold text-sg group-hover:underline underline-offset-4">
              {t("link")}
              <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </span>
          </div>
        </Link>
      </Container>
    </Section>
  );
}
