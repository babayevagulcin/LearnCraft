import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import type { CategoryView } from "@/lib/supabase/catalog-runtime";
import { categories } from "@/data/home";
import { StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { CategoryCard } from "./category-card";
import { SectionHeading } from "./section-heading";

const editorialOrder = new Map<string, number>(categories.map(({ slug }, index) => [slug, index]));

export function CategorySection({ items = categories }: { items?: readonly (typeof categories[number] | CategoryView)[] }) {
  const t = useTranslations("Categories");
  const ordered = [...items].sort((left, right) =>
    (editorialOrder.get(left.slug) ?? editorialOrder.size) - (editorialOrder.get(right.slug) ?? editorialOrder.size));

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
          {ordered.map((category, index) => {
            const layout = ordered.length === 6 && index === 5 && category.slug === "handmade-crafts"
              ? "compact" : ordered.length >= 5 && index === 0 ? "lead" : "tile";

            return (
              <StaggerItem key={category.id} data-layout={layout}>
                <CategoryCard
                  href={`${routes.explore}?category=${category.slug}`}
                  image={category.image}
                  name={"name" in category ? category.name : t(category.id)}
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
