import { useLocale, useTranslations } from "next-intl";
import { AnimatedCounterGroup } from "@/components/ui/animated-counter-group";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { Statistic } from "@/data/demo-statistics";
import { StatisticItem } from "./statistic-item";
import "./statistics-section.css";

export function StatisticsSection({ statistics, demo = false, exact = false }: { statistics: readonly Statistic[]; demo?: boolean; exact?: boolean }) {
  const t = useTranslations("Statistics");
  const locale = useLocale();

  return (
    <section className="statistics-section site-container" aria-labelledby="statistics-title">
      <ScrollReveal className="statistics-panel">
        <div className="statistics-intro">
          {demo && <span className="statistics-demo">{t("demo")}</span>}
          <h2 id="statistics-title">{t("title")}</h2>
          <p>{t("description")}</p>
        </div>
        <AnimatedCounterGroup locale={locale} className="statistics-grid">
          {statistics.map((statistic) => <StatisticItem key={statistic.id} statistic={statistic} exact={exact} />)}
        </AnimatedCounterGroup>
      </ScrollReveal>
    </section>
  );
}
