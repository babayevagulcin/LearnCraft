import { BookOpen, GraduationCap, Palette, Users } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import type { Statistic } from "@/data/demo-statistics";

const icons = {
  activeCourses: BookOpen,
  instructors: Users,
  creativeCategories: Palette,
  learners: GraduationCap,
};

export function StatisticItem({ statistic, exact = false }: { statistic: Statistic; exact?: boolean }) {
  const t = useTranslations("Statistics");
  const { number } = useFormatter();
  const Icon = icons[statistic.id];

  return (
    <div className="statistic-item">
      <dt className="statistic-label">
        <span className="statistic-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.65} /></span>
        {t(statistic.id)}
      </dt>
      <dd className="statistic-value">
        <span className="sr-only">{exact ? number(statistic.value) : t("atLeast", { count: statistic.value })}</span>
        <AnimatedCounter value={statistic.value} formattedValue={number(statistic.value)} exact={exact} />
      </dd>
    </div>
  );
}
