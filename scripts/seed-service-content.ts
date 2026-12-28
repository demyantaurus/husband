/**
 * Upserts full service page content: priceFrom, shortDescription, rich description,
 * and main image from /public/images/services/{slug}.jpg into Payload CMS.
 *
 * Run: npx tsx scripts/seed-service-content.ts
 */
import "dotenv/config";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getPayload } from "payload";

import config from "../src/payload.config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

type ServiceContent = {
  slug: string;
  title: string;
  priceFrom: number;
  duration: string;
  shortDescription: string;
  seoDescription: string;
  blocks: unknown[];
};

function text(value: string, bold = false) {
  return {
    type: "text",
    text: value,
    format: bold ? 1 : 0,
    detail: 0,
    mode: "normal",
    style: "",
    version: 1,
  };
}

function paragraph(...parts: Array<string | ReturnType<typeof text>>) {
  return {
    type: "paragraph",
    children: parts.map((part) =>
      typeof part === "string" ? text(part) : part,
    ),
    direction: "ltr",
    format: "",
    indent: 0,
    textFormat: 0,
    version: 1,
  };
}

function heading(tag: "h2" | "h3", value: string) {
  return {
    type: "heading",
    tag,
    children: [text(value)],
    direction: "ltr",
    format: "",
    indent: 0,
    version: 1,
  };
}

function bullets(items: string[]) {
  return {
    type: "list",
    listType: "bullet",
    start: 1,
    tag: "ul",
    direction: "ltr",
    format: "",
    indent: 0,
    version: 1,
    children: items.map((item, index) => ({
      type: "listitem",
      value: index + 1,
      direction: "ltr",
      format: "",
      indent: 0,
      version: 1,
      children: [text(item)],
    })),
  };
}

function richText(children: unknown[]) {
  return {
    root: {
      type: "root",
      children,
      direction: "ltr",
      format: "",
      indent: 0,
      version: 1,
    },
  };
}

/** Mid-market «от» BYN — aligned with seed + open Minsk handyman price lists 2025–2026 */
const SERVICES: ServiceContent[] = [
  {
    slug: "zamena-smesitelya",
    title: "Замена смесителя",
    priceFrom: 35,
    duration: "от 1 часа",
    shortDescription:
      "Снимем старый смеситель на кухне или в ванной, поставим новый и проверим стыки под напором воды.",
    seoDescription:
      "Замена смесителя в Минске: демонтаж, монтаж, проверка подводки. От 35 руб., сумму фиксируем до старта.",
    blocks: [
      heading("h2", "Когда проще поставить новый, чем чинить старый"),
      paragraph(
        "Кран капает при закрытом рычаге, ручка люфтит или под мойкой постоянно сыро — картридж и прокладки уже не спасают надолго. В таких случаях меняем смеситель целиком: быстрее и спокойнее по гарантии герметичности.",
      ),
      heading("h2", "Что делаем на выезде"),
      bullets([
        "Перекрываем воду, снимаем старый прибор и смотрим состояние подводки",
        "Ставим новый смеситель, при нужде меняем прокладки и гибкие шланги",
        "Гоняем воду под давлением, протираем зону работ",
      ]),
      heading("h2", "Что лучше подготовить"),
      paragraph(
        "Можно купить смеситель заранее или выбрать модель вместе с мастером по фото отверстия и вылета из стены. Если резьба сорвана или оси эксцентриков «пляшут» — скажем до начала и согласуем доплату.",
      ),
      paragraph(
        text("Цена «от» "),
        text("35 руб.", true),
        text(
          " — ориентир для обычной замены без скрытого монтажа. Точную сумму фиксируем до старта.",
        ),
      ),
    ],
  },
  {
    slug: "ustranenie-protechki",
    title: "Устранение протечки",
    priceFrom: 30,
    duration: "от 1 часа",
    shortDescription:
      "Найдём, откуда течёт — сифон, шланг или фитинг — и закроем течь точечно, без лишней разборки.",
    seoDescription:
      "Устранение протечки в Минске: сифон, подводка, соединения. Минимальная стоимость выезда по г. Минску — 50 руб.",
    blocks: [
      heading("h2", "Какие течи обычно закрываем за визит"),
      paragraph(
        "Мокрый шкаф под раковиной, лужа у стиралки, капель из сифона или влажное место на гибком шланге. Ищем конкретный узел и чиним его — без замены соседних деталей «на всякий случай».",
      ),
      heading("h2", "Порядок работ"),
      bullets([
        "Осматриваем зону, при нужде подсвечиваем и проверяем узлы под давлением",
        "Меняем уплотнение, сифон, кусок подводки или фитинг — по факту дефекта",
        "Сушим контрольную зону и подскажем, что стоит заменить в ближайшие недели",
      ]),
      heading("h2", "Честно про скрытые течи"),
      paragraph(
        "Если вода идёт из стены или из закрытой разводки, сразу скажем про объём доступа. Открытые узлы в большинстве случаев закрываем в день звонка.",
      ),
      paragraph(
        text("Ориентир по работе — "),
        text("от 30 руб.", true),
        text(
          ". Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Итог — после осмотра, до начала работ.",
        ),
      ),
    ],
  },
  {
    slug: "ustanovka-rozetki",
    title: "Установка розетки / выключателя",
    priceFrom: 15,
    duration: "от 40 минут",
    shortDescription:
      "Поставим или заменим розетку и выключатель на готовой проводке — без штроб и пыли по всей комнате.",
    seoDescription:
      "Установка и замена розетки или выключателя в Минске без штробления. Минимальная стоимость выезда по г. Минску — 50 руб.",
    blocks: [
      heading("h2", "Типичные задачи"),
      paragraph(
        "Механизм искрит, корпус треснул, нужна розетка с заземлением, двойной блок вместо одинарного или новый выключатель после ремонта. Работаем по уже проложенному кабелю: без долбёжки стен.",
      ),
      heading("h2", "На месте"),
      bullets([
        "Отключаем линию, проверяем фазу и состояние подрозетника",
        "Зачищаем жилы, ставим механизм, собираем рамку",
        "Проверяем нагрузкой и убираем за собой",
      ]),
      heading("h2", "Что не входит в базовую цену"),
      paragraph(
        "Штробление, перенос линии и монтаж в гипсокартон «с нуля» считаем отдельно. Если в щитке нет понятной маркировки — сначала разбираемся с автоматами, а не гадаем наугад.",
      ),
      paragraph(
        text("Цена "),
        text("от 15 руб.", true),
        text(
          " за точку без штробления. Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Несколько точек за один выезд — выгоднее.",
        ),
      ),
    ],
  },
  {
    slug: "podves-lyustry",
    title: "Подвес люстры",
    priceFrom: 35,
    duration: "от 1 часа",
    shortDescription:
      "Закрепим люстру или светильник на подходящий крепёж и подключим к уже выведенным проводам.",
    seoDescription:
      "Подвес люстры и светильника в Минске с подключением к готовой проводке. Минимальная стоимость выезда по г. Минску — 50 руб.",
    blocks: [
      heading("h2", "Крепление под вес и тип потолка"),
      paragraph(
        "Светильник должен висеть на крепеже под бетон, гипсокартон или закладную натяжного потолка — а не на паре саморезов в штукатурку. Подключаем к выводам, проверяем фазы и работу выключателя.",
      ),
      heading("h2", "Этапы"),
      bullets([
        "Оцениваем перекрытие и допустимую нагрузку",
        "Собираем крепёж, вешаем корпус, соединяем клеммы",
        "Включаем свет, проверяем люфт, оставляем потолок аккуратным",
      ]),
      heading("h2", "Что пригодится до визита"),
      paragraph(
        "Инструкция к светильнику и понимание, где закладная (для натяжных). Если закладной нет — обсудим варианты до сверления, а не после повреждения полотна.",
      ),
      paragraph(
        text("Ориентир "),
        text("от 35 руб.", true),
        text(
          " при готовой проводке. Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально.",
        ),
      ),
    ],
  },
  {
    slug: "sborka-mebeli",
    title: "Сборка мебели",
    priceFrom: 45,
    duration: "от 2 часов",
    shortDescription:
      "Соберём шкаф, комод или стол по схеме и выставим двери с ящиками по уровню.",
    seoDescription:
      "Сборка корпусной мебели в Минске: шкаф, комод, стол. По инструкции, от 45 руб.",
    blocks: [
      heading("h2", "Ровный корпус без перекосов"),
      paragraph(
        "Идём по инструкции производителя: плоскости сходятся, двери без клина, ящики ходят свободно. Где нужно для безопасности — крепим antishock к стене.",
      ),
      heading("h2", "Что собираем"),
      bullets([
        "Шкафы, комоды, столы, стеллажи из плоских упаковок",
        "Регулировка петель, направляющих и ручек",
        "Сверка комплектации до финальной стяжки",
      ]),
      heading("h2", "Как ускорить выезд"),
      paragraph(
        "Освободите место сборки и держите фурнитуру из пакетов рядом. Кухни под размер, встроенные купе и сложные механизмы считаем отдельно — после фото и списка модулей.",
      ),
      paragraph(
        text("Стартовая цена "),
        text("от 45 руб.", true),
        text(
          " за типовой корпусный предмет. Итог зависит от числа модулей и фурнитуры.",
        ),
      ),
    ],
  },
  {
    slug: "naveska-polok",
    title: "Навеска полок и карнизов",
    priceFrom: 20,
    duration: "от 1 часа",
    shortDescription:
      "Закрепим полки, карнизы, зеркала и кронштейн ТВ с крепежом под материал стены.",
    seoDescription:
      "Навеска полок, карнизов и зеркал в Минске. Крепёж под бетон, кирпич и гипсокартон. От 20 руб.",
    blocks: [
      heading("h2", "Крепёж под нагрузку, а не «наугад»"),
      paragraph(
        "Подбираем дюбель или анкер под вес и стену: бетон, кирпич, пазогребень, гипсокартон. Размечаем по уровню, сверлим аккуратно рядом с розетками и стояками.",
      ),
      heading("h2", "На выезде"),
      bullets([
        "Разметка с учётом розеток, швов плитки и скрытых коммуникаций",
        "Монтаж полок, карнизов, зеркал, кронштейнов",
        "Проверка нагрузки и уборка пыли после сверления",
      ]),
      heading("h2", "Перед визитом"),
      paragraph(
        "Пришлите фото стены и самой полки или карниза — скажем, хватит ли комплектного крепежа. Для ТВ укажите диагональ и тип кронштейна.",
      ),
      paragraph(
        text("Цена "),
        text("от 20 руб.", true),
        text(
          " за позицию. Несколько точек за один выезд обычно дешевле по суммарному времени.",
        ),
      ),
    ],
  },
];

async function ensureServiceImage(
  payload: Awaited<ReturnType<typeof getPayload>>,
  slug: string,
  title: string,
): Promise<number | null> {
  const filePath = path.join(
    root,
    "public",
    "images",
    "services",
    `${slug}.jpg`,
  );
  if (!existsSync(filePath)) {
    console.warn("no local image for", slug);
    return null;
  }

  const buffer = readFileSync(filePath);
  const filename = `${slug}.jpg`;

  const existing = await payload.find({
    collection: "media",
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
  });
  if (existing.docs[0]) {
    return Number(existing.docs[0].id);
  }

  const media = await payload.create({
    collection: "media",
    data: {
      alt: title,
    },
    file: {
      data: buffer,
      mimetype: "image/jpeg",
      name: filename,
      size: buffer.length,
    },
    overrideAccess: true,
  });

  return Number(media.id);
}

async function main() {
  const payload = await getPayload({ config });

  for (const item of SERVICES) {
    const found = await payload.find({
      collection: "services",
      where: { slug: { equals: item.slug } },
      limit: 1,
      depth: 0,
    });
    const doc = found.docs[0];
    if (!doc) {
      console.warn("missing service", item.slug);
      continue;
    }

    const imageId = await ensureServiceImage(payload, item.slug, item.title);

    await payload.update({
      collection: "services",
      id: doc.id,
      overrideAccess: true,
      data: {
        title: item.title,
        shortDescription: item.shortDescription,
        priceFrom: item.priceFrom,
        duration: item.duration,
        description: richText(item.blocks) as never,
        published: true,
        ...(imageId ? { image: imageId } : {}),
        seo: {
          title: item.title,
          description: item.seoDescription,
        },
      },
    });

    console.log(
      `updated ${item.slug}: ${item.priceFrom} BYN`,
      imageId ? `image#${imageId}` : "no-image",
    );
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
