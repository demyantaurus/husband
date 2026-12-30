import type { Metadata } from "next";

import { getMinOrder } from "@/shared/api/minOrder";
import { buildPricingNotes } from "@/shared/config/pricing";
import { siteConfig } from "@/shared/config/site";
import { ServicesPage } from "@/views/services";

export async function generateMetadata(): Promise<Metadata> {
  const { amount, minVisitNote } = buildPricingNotes(await getMinOrder());
  return {
    title: "Услуги мастера на час в Минске",
    description: `Каталог услуг мастера на час. ${minVisitNote} Поездка в магазин за материалами — по договорённости.`,
    alternates: { canonical: "/services" },
    openGraph: {
      title: `Услуги – ${siteConfig.name}`,
      description: `Бытовой ремонт, электрика, мебель. Минск — выезд от ${amount} руб.; район и магазин — по договорённости.`,
      url: "/services",
    },
  };
}

export default function Page() {
  return <ServicesPage />;
}
