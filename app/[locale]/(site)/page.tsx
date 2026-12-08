import { Booking } from "@/components/home/booking";
import {
  CasesBlock,
  ClientsBlock,
  HeroCard,
  PartnerBlock,
  ProductsBlock,
  ServicesBlock,
} from "@/components/home/home-cards";
import { ClientMessages } from "@/components/client-messages";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("home");

// 8/12/2026: one pale ground and white cards, on the model of miles-and-more.com (Dre).
export default function HomePage() {
  return (
    <ClientMessages namespaces={["Home.hero"]}>
      <div className="bg-pale">
        <HeroCard />
        <PartnerBlock />
        <ServicesBlock />
        <ProductsBlock />
        <ClientsBlock />
        <CasesBlock />
        <Booking />
      </div>
    </ClientMessages>
  );
}
