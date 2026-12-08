import { AgenciesBand } from "@/components/home/agencies-band";
import { Booking } from "@/components/home/booking";
import { CaseStudies } from "@/components/home/case-studies";
import { ClientLogos } from "@/components/home/client-logos";
import { Hero } from "@/components/home/hero";
import { PartnerHow } from "@/components/home/partner-how";
import { Products } from "@/components/home/products";
import { ServicesGrid } from "@/components/home/services-grid";
import { ClientMessages } from "@/components/client-messages";
import { WorldMap } from "@/components/sections/world-map";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("home");

export default function HomePage() {
  return (
    <ClientMessages namespaces={["Home.hero"]}>
      <Hero />
      <ClientLogos />
      <PartnerHow />
      <ServicesGrid />
      <Products />
      <CaseStudies />
      <WorldMap />
      <Booking />
      <AgenciesBand />
    </ClientMessages>
  );
}
