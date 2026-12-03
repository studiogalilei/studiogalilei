import type { Metadata } from "next";
import Script from "next/script";
import { GestionaleLanding } from "@/components/gestionale-tour-operator/landing";

export const metadata: Metadata = {
  title: { absolute: "Il gestionale per il tuo tour operator | Studio Galilei" },
  description:
    "Il gestionale su misura per tour operator: liste passeggeri, autisti, posti e promemoria ai clienti in un'unica app collegata al tuo booking. Ricevi il progetto in 48 ore.",
  robots: { index: false },
  icons: { icon: { url: "/images/gestionale-tour-operator/favicon.svg", type: "image/svg+xml" } },
};

const GTM_ID = "GTM-KC27Q2DN";

/** Meta campaign landing page (Italian only): no site navbar or footer, see the Navbar. */
export default function GestionaleTourOperatorPage() {
  return (
    <>
      {/* Google Tag Manager for this landing page (its own container) */}
      <Script id="gtm-gestionale-tour-operator" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        strategy="afterInteractive"
      />
      <GestionaleLanding />
    </>
  );
}
