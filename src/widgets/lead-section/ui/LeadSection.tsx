import { LeadFormLazy } from "@/features/submit-lead/ui/LeadFormLazy";
import { withMinOrder } from "@/shared/api/minOrder";
import { Section } from "@/shared/ui/Section";

import styles from "./LeadSection.module.css";

type Benefit = {
  label: string;
  value: string;
};

type LeadSectionProps = {
  title?: string;
  lead?: string;
  asideTitle?: string;
  benefits?: Benefit[];
  sourcePage?: string;
  serviceId?: string;
  serviceTitle?: string;
};

const defaultBenefits: Benefit[] = [
  { label: "До выезда", value: "Минск от 50 руб., район — индивидуально" },
  { label: "На объекте", value: "Аккуратно в жилом доме" },
  { label: "После", value: "Проверка и гарантия на результат" },
];

export async function LeadSection({
  title = "Вызвать мастера",
  lead = "",
  asideTitle = "Как работаем",
  benefits = defaultBenefits,
  sourcePage = "/",
  serviceId,
  serviceTitle,
}: LeadSectionProps) {
  const items = await withMinOrder(benefits?.length ? benefits : defaultBenefits);

  return (
    <Section id="lead" title={title} lead={lead}>
      <div className={styles.layout}>
        <aside className={styles.aside}>
          <h3>{asideTitle}</h3>
          <ul>
            {items.map((item) => (
              <li key={`${item.label}-${item.value}`}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </li>
            ))}
          </ul>
        </aside>
        <div className={styles.wrap}>
          <LeadFormLazy
            sourcePage={sourcePage}
            serviceId={serviceId}
            serviceTitle={serviceTitle}
          />
        </div>
      </div>
    </Section>
  );
}
