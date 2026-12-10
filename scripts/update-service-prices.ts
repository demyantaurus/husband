import "dotenv/config";

import { getPayload } from "payload";
import config from "../src/payload.config";

/** Mid-market «от» in BYN (Minsk handyman sites, open sources 2025–2026). */
const PRICES_BY_SLUG: Record<string, number> = {
  "zamena-smesitelya": 35,
  "ustranenie-protechki": 30,
  "ustanovka-rozetki": 15,
  "podves-lyustry": 35,
  "sborka-mebeli": 45,
  "naveska-polok": 20,
};

async function main() {
  const payload = await getPayload({ config });

  for (const [slug, priceFrom] of Object.entries(PRICES_BY_SLUG)) {
    const found = await payload.find({
      collection: "services",
      where: { slug: { equals: slug } },
      limit: 1,
    });
    const doc = found.docs[0];
    if (!doc) {
      console.warn("skip missing", slug);
      continue;
    }
    await payload.update({
      collection: "services",
      id: doc.id,
      data: { priceFrom },
    });
    console.log(`updated ${slug}: ${priceFrom} BYN`);
  }

  const faq = await payload.find({
    collection: "faq",
    where: { question: { contains: "выезд" } },
    limit: 5,
  });
  for (const item of faq.docs) {
    await payload.update({
      collection: "faq",
      id: item.id,
      data: {
        answer:
          "Выезд по Минску обычно входит в стоимость работ. Минимальный заказ – от 50 руб. Выезд без проведения работ - от 30 руб.",
      },
    });
    console.log("updated faq", item.id);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
