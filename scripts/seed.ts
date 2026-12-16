import "dotenv/config";

import { getPayload } from "payload";
import config from "../src/payload.config";

async function seed() {
  const payload = await getPayload({ config });

  const existingCategories = await payload.find({
    collection: "service-categories",
    limit: 1,
  });

  if (existingCategories.totalDocs > 0) {
    console.log("Seed skipped: categories already exist");
    process.exit(0);
  }

  const categories = await Promise.all(
    [
      { title: "Сантехника", slug: "santehnika", order: 1 },
      { title: "Электрика", slug: "elektrika", order: 2 },
      { title: "Мебель", slug: "mebel", order: 3 },
      { title: "Мелкий быт", slug: "muzh-na-chas", order: 4 },
    ].map((item) =>
      payload.create({
        collection: "service-categories",
        data: {
          title: item.title,
          slug: item.slug,
          order: item.order,
          description: `Работы категории «${item.title}»`,
        },
      }),
    ),
  );

  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  // Full texts/images: npm run seed:services (after first seed)
  const services = [
    {
      title: "Замена смесителя",
      slug: "zamena-smesitelya",
      category: bySlug.santehnika,
      shortDescription:
        "Снимем старый кран, поставим новый на кухне или в ванной и проверим герметичность под давлением.",
      // Рынок Минска 2025–2026 (открытые прайсы): смеситель ~23–60 BYN
      priceFrom: 35,
      duration: "от 1 часа",
      order: 1,
    },
    {
      title: "Устранение протечки",
      slug: "ustranenie-protechki",
      category: bySlug.santehnika,
      shortDescription:
        "Находим источник влаги — сифон, подводка или соединение — и делаем локальный ремонт без лишней разборки.",
      // Сифон / протечка / засор: ~30–40 BYN
      priceFrom: 30,
      duration: "от 1 часа",
      order: 2,
    },
    {
      title: "Установка розетки / выключателя",
      slug: "ustanovka-rozetki",
      category: bySlug.elektrika,
      shortDescription:
        "Заменим или поставим розетку и выключатель на готовой проводке — без штробления стен.",
      // Точка розетки/выключателя: ~8–25 BYN (без штробления)
      priceFrom: 15,
      duration: "от 40 минут",
      order: 3,
    },
    {
      title: "Подвес люстры",
      slug: "podves-lyustry",
      category: bySlug.elektrika,
      shortDescription:
        "Повесим люстру или светильник и подключим к готовой проводке с проверкой крепления.",
      // Люстра к готовой проводке: ~13–50 BYN
      priceFrom: 35,
      duration: "от 1 часа",
      order: 4,
    },
    {
      title: "Сборка мебели",
      slug: "sborka-mebeli",
      category: bySlug.mebel,
      shortDescription:
        "Соберём шкаф, комод или стол по схеме производителя и подтянем фурнитуру по уровню.",
      // Корпусный шкаф/комод: ~30–80 BYN
      priceFrom: 45,
      duration: "от 2 часов",
      order: 5,
    },
    {
      title: "Навеска полок и карнизов",
      slug: "naveska-polok",
      category: bySlug["muzh-na-chas"],
      shortDescription:
        "Надёжно закрепим полки, карнизы, зеркала и кронштейн ТВ с учётом материала стены.",
      // Полка/карниз: ~8–35 BYN за позицию
      priceFrom: 20,
      duration: "от 1 часа",
      order: 6,
    },
  ];

  for (const service of services) {
    await payload.create({
      collection: "services",
      data: {
        ...service,
        published: true,
        seo: {
          title: service.title,
          description: service.shortDescription,
        },
      },
    });
  }

  const reviews = [
    {
      authorName: "Анна",
      phone: "+375291111111",
      location: "Центр",
      text: "Приехал вовремя, аккуратно поменял смеситель и подтянул сифон. Без грязи и лишних разговоров.",
      rating: 5,
      reviewedAt: "2026-09-12",
    },
    {
      authorName: "Игорь",
      phone: "+375292222222",
      location: "Северный район",
      text: "Собрал шкаф и повесил ТВ. Цена как обсуждали, сделал за один выезд.",
      rating: 5,
      reviewedAt: "2026-08-03",
    },
    {
      authorName: "Марина",
      phone: "+375293333333",
      location: "Заречье",
      text: "Помогли с розетками на кухне после ремонта. Объяснили, что лучше не трогать в щитке.",
      rating: 4,
      reviewedAt: "2026-07-21",
    },
  ];

  for (const review of reviews) {
    await payload.create({
      collection: "reviews",
      data: { ...review, published: true },
      context: { skipTelegramHook: true },
    });
  }

  const faq = [
    {
      question: "Сколько стоит выезд?",
      answer:
        'Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Также при необходимости оговаривается поездка в магазин за материалами. Итог по объёму работ согласуем до старта.',
      order: 1,
    },
    {
      question: "Как быстро можете приехать?",
      answer:
        "Чаще всего в день обращения или на следующий. Точное окно согласуем по телефону.",
      order: 2,
    },
    {
      question: "Нужно ли покупать материалы заранее?",
      answer:
        "Если знаете модель — можно купить сами. Иначе подскажем, что нужно. При необходимости отдельно оговаривается поездка в магазин за материалами.",
      order: 3,
    },
    {
      question: "Даёте ли гарантию?",
      answer:
        "Да, на выполненные работы. Срок зависит от типа задачи – уточним до начала.",
      order: 4,
    },
  ];

  for (const item of faq) {
    await payload.create({
      collection: "faq",
      data: { ...item, published: true },
    });
  }

  await payload.updateGlobal({
    slug: "site-settings",
    data: {
      phone: "+375 (29) 000-00-00",
      phoneHref: "+375290000000",
      email: "info@masterna-chas.by",
      workHours: "Пн–Вс 8:00–22:00",
      serviceArea:
        "Минск и Минский р-н. Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Также при необходимости оговаривается поездка в магазин за материалами.",
      telegram: "@masterna_chas_bot",
      loyaltyDiscount: {
        enabled: true,
        tiers: [
          { minClosedOrders: 3, discountPercent: 5 },
          { minClosedOrders: 5, discountPercent: 7 },
          { minClosedOrders: 10, discountPercent: 10 },
        ],
      },
    },
  });

  console.log(
    "Seed completed: categories, services, reviews, faq, site-settings",
  );
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
