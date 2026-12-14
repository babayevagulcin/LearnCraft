import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { categories } from "@/data/home";
import { StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { CategoryCard } from "./category-card";
import { SectionHeading } from "./section-heading";

export function CategorySection() {
  const t = useTranslations("Categories");

  return (
    <section className="categories-section" aria-labelledby="categories-title">
      <div className="site-container">
        <SectionHeading
          id="categories-title"
          title={t("title")}
          description={t("description")}
          href={routes.categories}
          linkLabel={t("viewAll")}
        />
        <StaggerContainer className="category-grid">
          {categories.map((category, index) => {
            const layout = category.id === "crafts" ? "compact" : index === 0 ? "lead" : "tile";

            return (
              <StaggerItem key={category.id} data-layout={layout}>
                <CategoryCard
                  href={`${routes.explore}?category=${category.slug}`}
                  image={category.image}
                  name={t(category.id)}
                  layout={layout}
                />
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
