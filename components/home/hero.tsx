import { useTranslations } from "next-intl";
import { Download } from "@/components/icons";
import { ButtonLink, DownloadLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { presentationPdf } from "@/lib/company";
import { LiveFlow } from "./live-flow";
import { ScrollToBooking } from "./scroll-to-booking";

export function Hero() {
  const t = useTranslations("Home.hero");
  return (
    // the header floats over the hero here, hence the extra 72px of top padding
    <section className="relative isolate overflow-hidden bg-sg-deep pt-[176px] pb-40 text-white md:pt-[208px] md:pb-56">
      {/* eslint-disable-next-line @next/next/no-img-element -- same markup as the legacy site */}
      <img
        src="/images/hero-venezia.webp"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_88%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_15%,#2f3e8b80,transparent_55%),linear-gradient(to_bottom,#061773f2,#061773e6_55%,#061773d9)]"
      />
      <Container className="grid grid-cols-[minmax(0,1fr)] items-center gap-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-6">
        <div className="max-w-[36rem]">
          <h1 className="text-2.6rem leading-[1.06] font-semibold tracking-[-0.035em] md:text-[3.9rem]">
            {t.rich("title", {
              partner: (chunks) => <span className="text-cream">{chunks}</span>,
              br: () => <br />,
            })}
          </h1>
          <p className="mt-7 text-18 leading-1.7 text-white/78">{t("intro")}</p>
          <p className="mt-4 text-16 leading-1.7 text-white/60">{t("method")}</p>
          <div className="mt-10 flex flex-wrap gap-3 max-sm:grid">
            <ScrollToBooking>
              <ButtonLink href="/contatti" variant="light" className="max-sm:w-full">
                {t("bookCall")}
              </ButtonLink>
            </ScrollToBooking>
            <DownloadLink
              href={presentationPdf.href}
              filename={presentationPdf.filename}
              variant="ghost-light"
              className="max-sm:w-full"
            >
              <Download size={17} strokeWidth={2.2} aria-hidden="true" />
              {t("download")}
            </DownloadLink>
          </div>
          {/* what a buyer looks for first: price, time, ownership */}
          <dl className="mt-10 grid max-w-[34rem] grid-cols-3 gap-x-5 border-t border-white/15 pt-6">
            {(t.raw("facts") as { value: string; label: string }[]).map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1.5 text-13 leading-[1.45] text-white/65">{fact.label}</dt>
                <dd className="text-18 leading-1.15 font-semibold text-cream sm:text-22">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mx-auto w-full max-w-[34rem] md:pl-6">
          <LiveFlow />
        </div>
      </Container>
    </section>
  );
}
