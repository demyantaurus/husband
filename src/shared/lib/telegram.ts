type SendTelegramResult = { ok: true } | { ok: false; error: string };

export type LeadOrderHistoryItem = {
  id: string | number;
  orderNumber?: string | null;
  createdAt: string;
  status: string;
};

export type LeadTelegramPayload = {
  id: string | number;
  orderNumber?: string | null;
  name: string;
  phone: string;
  contactMethodLabel?: string | null;
  email?: string | null;
  address?: string | null;
  message?: string | null;
  sourcePage?: string | null;
  serviceTitle?: string | null;
  photoCount?: number;
  promoCode?: string | null;
  discountPercent?: number | null;
  discountSource?: "none" | "promo" | "loyalty" | "pwa" | null;
  fromPwa?: boolean;
  quotedPrice?: number | null;
  discountAmount?: number | null;
  finalAmount?: number | null;
  assigneeName?: string | null;
  previousOrders?: LeadOrderHistoryItem[];
  customerStatus?: "regular" | "vip" | "blacklisted";
  blacklistReason?: string | null;
};

const LEAD_STATUS_LABELS: Record<string, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Завершена",
  spam: "Спам",
};

function formatLeadStatus(status: string): string {
  return LEAD_STATUS_LABELS[status] || status;
}

function formatLeadDateTime(value: string): string {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function formatOrderRef(order: {
  id: string | number;
  orderNumber?: string | null;
}): string {
  return order.orderNumber?.trim() || `#${order.id}`;
}

const SOURCE_LABELS: Record<string, string> = {
  home: "Главная",
  header: "Шапка сайта",
  "top-bar": "Верхняя полоса",
  "sticky-cta": "Плавающая кнопка",
  "mobile-nav": "Нижнее меню",
  telegram: "Telegram-бот",
};

/** Skip empty / root paths that only confuse managers in chat */
export function formatSourceLabel(sourcePage?: string | null): string | null {
  if (!sourcePage) return null;
  const raw = sourcePage.trim();
  if (!raw || raw === "/") return null;
  if (SOURCE_LABELS[raw]) return SOURCE_LABELS[raw];
  if (raw.startsWith("/")) return `Страница ${raw}`;
  return raw;
}

export type ReviewTelegramPayload = {
  id: string | number;
  authorName: string;
  phone?: string | null;
  rating: number;
  text: string;
  location?: string | null;
  sourcePage?: string | null;
  published?: boolean;
  customerId?: string | number | null;
};

export function isTelegramConfigured(): boolean {
  return Boolean(
    process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID,
  );
}

export function formatLeadTelegramMessage(lead: LeadTelegramPayload): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const previous = lead.previousOrders ?? [];
  const lines: string[] = [];

  if (lead.customerStatus === "blacklisted") {
    lines.push("⛔ ЧЁРНЫЙ СПИСОК");
    if (lead.blacklistReason) lines.push(`Причина: ${lead.blacklistReason}`);
    lines.push("");
  } else if (lead.customerStatus === "vip") {
    lines.push("⭐ VIP-заказчик");
    lines.push("");
  }

  lines.push(
    lead.fromPwa
      ? "📱 Новая заявка из приложения – Мастер на час"
      : "🛠 Новая заявка – Мастер на час",
    "",
  );
  lines.push(`Номер заказа: ${formatOrderRef(lead)}`);
  lines.push(`Имя: ${lead.name}`, `Телефон: ${lead.phone}`);
  if (lead.contactMethodLabel) lines.push(`Способ связи: ${lead.contactMethodLabel}`);
  if (lead.email) lines.push(`Почта: ${lead.email}`);

  const statusLabel =
    lead.customerStatus === "blacklisted"
      ? "Чёрный список"
      : lead.customerStatus === "vip"
        ? "VIP"
        : "Обычный";
  lines.push(`Статус заказчика: ${statusLabel}`);

  if (lead.serviceTitle) lines.push(`Услуга: ${lead.serviceTitle}`);
  if (lead.address) lines.push(`Адрес: ${lead.address}`);
  if (lead.message) lines.push(`Комментарий: ${lead.message}`);
  if (lead.assigneeName) lines.push(`Исполнитель: ${lead.assigneeName}`);
  if (lead.promoCode) {
    const pct =
      lead.discountPercent != null && Number(lead.discountPercent) > 0
        ? ` (−${lead.discountPercent}%)`
        : "";
    lines.push(`Промокод: ${lead.promoCode}${pct}`);
  }
  if (lead.discountSource === "pwa" && lead.discountPercent) {
    lines.push(`Скидка за заказ из приложения: −${lead.discountPercent}%`);
  }
  if (lead.quotedPrice != null && Number.isFinite(Number(lead.quotedPrice))) {
    lines.push(`Цена до скидки: ${lead.quotedPrice} руб.`);
    if (lead.discountAmount != null && Number(lead.discountAmount) > 0) {
      const source =
        lead.discountSource === "loyalty"
          ? " (накопительная)"
          : lead.discountSource === "promo"
            ? " (промокод)"
            : lead.discountSource === "pwa"
              ? " (приложение)"
              : "";
      lines.push(`Скидка: ${lead.discountAmount} руб.${source}`);
    }
    if (lead.finalAmount != null && Number.isFinite(Number(lead.finalAmount))) {
      lines.push(`К оплате: ${lead.finalAmount} руб.`);
    }
  }
  if (lead.photoCount && lead.photoCount > 0) {
    lines.push(
      `Фото: ${lead.photoCount} шт. (смотрите в кабинете администратора)`,
    );
  }
  const sourceLabel = formatSourceLabel(lead.sourcePage);
  if (sourceLabel) lines.push(`Источник: ${sourceLabel}`);

  lines.push("");
  if (previous.length === 0) {
    lines.push("История: первый заказ по этому телефону");
  } else {
    lines.push(`История: ещё ${previous.length} заказ(ов) по этому телефону`);
    for (const order of previous.slice(0, 10)) {
      lines.push(
        `• ${formatOrderRef(order)} – ${formatLeadDateTime(order.createdAt)} – ${formatLeadStatus(order.status)}`,
      );
    }
    if (previous.length > 10) {
      lines.push(`… и ещё ${previous.length - 10}`);
    }
  }

  lines.push("", `Админка: ${siteUrl}/admin/collections/leads/${lead.id}`);
  if (lead.customerStatus !== "blacklisted") {
    lines.push(`Заказчики: ${siteUrl}/admin/collections/customers`);
  }

  return lines.join("\n");
}

export async function sendTelegramMessage(
  text: string,
): Promise<SendTelegramResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return {
      ok: false,
      error: "TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID не заданы",
    };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(12_000),
      },
    );

    const data = (await response.json()) as {
      ok?: boolean;
      description?: string;
    };

    if (!response.ok || !data.ok) {
      return {
        ok: false,
        error: data.description || `Telegram HTTP ${response.status}`,
      };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Неизвестная ошибка Telegram",
    };
  }
}

export async function notifyLeadTelegram(
  lead: LeadTelegramPayload,
): Promise<SendTelegramResult> {
  return sendTelegramMessage(formatLeadTelegramMessage(lead));
}

export function formatReviewTelegramMessage(
  review: ReviewTelegramPayload,
): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const stars = "★".repeat(Math.max(1, Math.min(5, Math.round(review.rating))));
  const lines = [
    "⭐ Новый отзыв – Мастер на час",
    "",
    `Имя: ${review.authorName}`,
  ];

  if (review.phone) lines.push(`Телефон: ${review.phone}`);
  lines.push(`Оценка: ${stars} (${review.rating}/5)`);
  if (review.location) lines.push(`Район: ${review.location}`);
  lines.push(`Текст: ${review.text}`);
  const reviewSource = formatSourceLabel(review.sourcePage);
  if (reviewSource) lines.push(`Источник: ${reviewSource}`);
  lines.push(
    "",
    review.published
      ? "Статус: уже опубликован"
      : "Статус: ждёт модерации (включите «Опубликовано» в кабинете администратора)",
    `Отзыв: ${siteUrl}/admin/collections/reviews/${review.id}`,
  );
  if (review.customerId) {
    lines.push(
      `Заказчик: ${siteUrl}/admin/collections/customers/${review.customerId}`,
    );
  }

  return lines.join("\n");
}

export async function notifyReviewTelegram(
  review: ReviewTelegramPayload,
): Promise<SendTelegramResult> {
  return sendTelegramMessage(formatReviewTelegramMessage(review));
}

export type MonthlyAchievementsTelegramPayload = {
  periodLabel: string;
  received: number;
  completed: number;
  completedAmount: number;
};

function formatRubAmount(value: number): string {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

/** Monthly CRM digest for Telegram. Title is fixed as «Достижения». */
export function formatMonthlyAchievementsMessage(
  stats: MonthlyAchievementsTelegramPayload,
): string {
  return [
    "🏆 Достижения",
    stats.periodLabel,
    "",
    `Поступило заказов: ${stats.received}`,
    `Выполнено: ${stats.completed}`,
    `Сумма: ${formatRubAmount(stats.completedAmount)} руб.`,
  ].join("\n");
}

export async function notifyMonthlyAchievementsTelegram(
  stats: MonthlyAchievementsTelegramPayload,
): Promise<SendTelegramResult> {
  return sendTelegramMessage(formatMonthlyAchievementsMessage(stats));
}

export type ExternalReviewTelegramPayload = {
  id: string | number;
  boardLabel: string;
  sourceTitle: string;
  authorName: string;
  rating?: number | null;
  text: string;
  listingTitle?: string | null;
  reviewUrl?: string | null;
};

export function formatExternalReviewTelegramMessage(
  review: ExternalReviewTelegramPayload,
): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const lines = [
    `⭐ Новый отзыв на ${review.boardLabel}`,
    "",
    `Страница: ${review.sourceTitle}`,
    `Автор: ${review.authorName}`,
  ];

  if (review.rating != null && Number.isFinite(Number(review.rating))) {
    const stars = "★".repeat(Math.max(1, Math.min(5, Math.round(review.rating))));
    lines.push(`Оценка: ${stars} (${review.rating}/5)`);
  }
  if (review.listingTitle) lines.push(`Объявление: ${review.listingTitle}`);
  lines.push(`Текст: ${review.text}`, "");
  if (review.reviewUrl) lines.push(`Отзыв: ${review.reviewUrl}`);
  lines.push(
    `Кабинет: ${siteUrl}/admin/collections/external-reviews/${review.id}`,
  );

  return lines.join("\n");
}
