import { Booking } from "@/components/home/booking";
import { CasesBlock, ProductsBlock } from "@/components/home/home-cards";
import {
  AudiencesBlock,
  CtaBand,
  EcosystemBlock,
  HeroBlue,
  PlatformBlock,
  ProofBlock,
  StepsBlock,
} from "@/components/home/home-muffin";
import { ClientMessages } from "@/components/client-messages";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("home");

/*
 * 8/12/2026, on the model of getmuffin.io (Dre): the promise with the product next to it,
 * proof, how simple it is, everything included, the platform, the invitation; then who it
 * is for, the first product, a real case and the calendar.
 */
export default function HomePage() {
  return (
    <ClientMessages namespaces={["Home.hero"]}>
      <div className="bg-pale">
        <HeroBlue />
        <ProofBlock />
        <StepsBlock />
        <EcosystemBlock />
        <PlatformBlock />
        <CtaBand />
        <AudiencesBlock />
        <ProductsBlock />
        <CasesBlock />
        <Booking />
      </div>
    </ClientMessages>
  );
}
