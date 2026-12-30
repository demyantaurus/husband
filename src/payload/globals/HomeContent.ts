import type { GlobalConfig } from "payload";

import { CMS_TAGS } from "@/shared/api/cms-cache";

import { authenticated } from "../access";
import { revalidateSiteCache } from "../hooks/revalidateSiteCache";

export const HomeContent: GlobalConfig = {
  slug: "home-content",
  label: "Главная страница",
  admin: {
    group: "Настройки",
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateSiteCache(CMS_TAGS.home)],
  },
  fields: [
    {
      type: "group",
      name: "topBar",
      label: "Верхняя полоса",
      fields: [
        {
          name: "badge",
          type: "text",
          label: "Бейдж",
          defaultValue: "Сегодня",
        },
        {
          name: "promo",
          type: "text",
          label: "Текст промо",
          defaultValue: "Минск от 50 руб. · Минский р-н — индивидуально",
        },
        {
          name: "cta",
          type: "text",
          label: "Текст кнопки",
          defaultValue: "Оставить заявку",
        },
      ],
    },
    {
      type: "group",
      name: "hero",
      label: "Hero / баннер",
      fields: [
        {
          name: "brand",
          type: "text",
          label: "Бренд на баннере",
          defaultValue: "Мастер на час",
        },
        {
          name: "title",
          type: "text",
          label: "Заголовок",
          defaultValue: "Мастер на дом – когда дома что-то сломалось",
        },
        {
          name: "lead",
          type: "textarea",
          label: "Подзаголовок",
          defaultValue:
            "Опишите задачу. Уточним объём, согласуем цену до старта и приедем в удобное окно.",
        },
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          label: "Баннер desktop / web",
          admin: {
            description: "Широкий кадр для десктопа.",
          },
        },
        {
          name: "imageMobile",
          type: "upload",
          relationTo: "media",
          label: "Баннер mobile",
          admin: {
            description: "Отдельный кадр для телефонов. Если пусто – desktop.",
          },
        },
        {
          name: "primaryCta",
          type: "text",
          label: "Основная кнопка",
          defaultValue: "Оставить заявку",
        },
        {
          name: "secondaryCta",
          type: "text",
          label: "Вторичная кнопка (если нет телефона)",
          defaultValue: "Смотреть услуги",
        },
        {
          name: "trustItems",
          type: "array",
          label: "Чеклист доверия",
          labels: { singular: "Пункт", plural: "Пункты" },
          maxRows: 6,
          fields: [
            { name: "text", type: "text", required: true, label: "Текст" },
          ],
          defaultValue: [
            { text: "Цена до старта работ" },
            { text: "Гарантия на результат" },
            { text: "Минск — выезд от 50 руб." },
            { text: "Несколько задач за один выезд" },
            { text: "Аккуратно в жилом доме" },
          ],
        },
      ],
    },
    {
      type: "group",
      name: "services",
      label: "Блок услуг",
      fields: [
        {
          name: "title",
          type: "text",
          defaultValue: "Что починим на выезде",
        },
        {
          name: "lead",
          type: "textarea",
          defaultValue:
            "Выберите задачу или опишите проблему в заявке – подскажем, что нужно для работы.",
        },
      ],
    },
    {
      type: "group",
      name: "how",
      label: "Как работаем",
      fields: [
        {
          name: "title",
          type: "text",
          defaultValue: "Как проходит выезд",
        },
        {
          name: "lead",
          type: "textarea",
          defaultValue: "Короткий понятный процесс без сюрпризов по цене.",
        },
        {
          name: "steps",
          type: "array",
          labels: { singular: "Шаг", plural: "Шаги" },
          fields: [
            { name: "title", type: "text", required: true },
            { name: "text", type: "textarea", required: true },
          ],
          defaultValue: [
            {
              title: "Заявка",
              text: "Оставьте телефон или опишите задачу на сайте.",
            },
            {
              title: "Уточнение",
              text: "Согласуем объём, материалы и цену до старта.",
            },
            {
              title: "Выезд",
              text: "Мастер приедет в согласованное окно.",
            },
            {
              title: "Результат",
              text: "Сделаем работу, проверим и уберём за собой.",
            },
          ],
        },
      ],
    },
    {
      type: "group",
      name: "reviews",
      label: "Блок отзывов",
      fields: [
        {
          name: "title",
          type: "text",
          defaultValue: "Отзывы",
        },
        {
          name: "lead",
          type: "textarea",
          defaultValue: "Что говорят клиенты, когда мастер уже уехал.",
        },
      ],
    },
    {
      type: "group",
      name: "reviewForm",
      label: "Форма отзыва",
      fields: [
        {
          name: "title",
          type: "text",
          defaultValue: "Оставить отзыв",
        },
        {
          name: "lead",
          type: "textarea",
          defaultValue:
            "Расскажите, как прошёл выезд. Опубликуем после проверки.",
        },
      ],
    },
    {
      type: "group",
      name: "faq",
      label: "Блок FAQ",
      fields: [
        {
          name: "title",
          type: "text",
          defaultValue: "Частые вопросы",
        },
        {
          name: "lead",
          type: "textarea",
          defaultValue: "Цена, сроки выезда и гарантия – коротко.",
        },
      ],
    },
    {
      type: "group",
      name: "lead",
      label: "Блок заявки",
      fields: [
        {
          name: "title",
          type: "text",
          defaultValue: "Вызвать мастера",
        },
        {
          name: "lead",
          type: "textarea",
          defaultValue: "Перезвоним, уточним задачу и предложим окно выезда.",
        },
        {
          name: "asideTitle",
          type: "text",
          label: "Заголовок слева",
          defaultValue: "Как работаем",
        },
        {
          name: "benefits",
          type: "array",
          label: "Пункты слева",
          labels: { singular: "Пункт", plural: "Пункты" },
          maxRows: 6,
          fields: [
            { name: "label", type: "text", required: true, label: "Подпись" },
            { name: "value", type: "text", required: true, label: "Текст" },
          ],
          defaultValue: [
            { label: "До выезда", value: "Минск от 50 руб., район — индивидуально" },
            { label: "На объекте", value: "Аккуратно в жилом доме" },
            { label: "После", value: "Проверка и гарантия на результат" },
          ],
        },
      ],
    },
    {
      type: "group",
      name: "about",
      label: "О нас (кратко)",
      fields: [
        {
          name: "title",
          type: "text",
          defaultValue: "Надёжный мастер без лишней суеты",
        },
        {
          name: "text",
          type: "textarea",
          defaultValue:
            "Берём бытовые задачи под ключ: от протечки и розетки до сборки шкафа. Честная оценка до начала работ, аккуратность и понятные сроки.",
        },
      ],
    },
  ],
};
