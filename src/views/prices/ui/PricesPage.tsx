import Link from "next/link";

import { getServices } from "@/entities/service/api/getServices";
import { formatPriceFrom } from "@/shared/lib/format";
import { Container } from "@/shared/ui/Container";
import { LeadSection } from "@/widgets/lead-section";

import styles from "./PricesPage.module.css";

export async function PricesPage() {
  const services = await getServices();
  const minPrice =
    services.length > 0
      ? Math.min(...services.map((service) => Number(service.priceFrom) || 0))
      : null;

  return (
    <>
      <div className={styles.intro}>
        <Container>
          <h1>Цены</h1>
          <p>
            Цены «от» берутся из карточек услуг в кабинете администратора и
            совпадают с каталогом.
            {minPrice != null && Number.isFinite(minPrice)
              ? ` Сейчас от ${new Intl.NumberFormat("ru-BY").format(minPrice)} руб.`
              : null}{" "}
            Точную сумму согласуем до выезда — без скрытых доплат по ходу
            работы.
          </p>
        </Container>
      </div>
      <Container className={styles.tableWrap}>
        {services.length === 0 ? (
          <p className={styles.empty}>
            Прайс появится после добавления услуг в CMS.
          </p>
        ) : (
          <ul className={styles.table}>
            {services.map((service) => (
              <li key={service.id} className={styles.row}>
                <div>
                  <Link href={`/services/${service.slug}`}>
                    {service.title}
                  </Link>
                  <p>{service.shortDescription}</p>
                </div>
                <strong>{formatPriceFrom(service.priceFrom)}</strong>
              </li>
            ))}
          </ul>
        )}
      </Container>
      <LeadSection sourcePage="/prices" title="Нужен расчёт под вашу задачу?" />
    </>
  );
}
