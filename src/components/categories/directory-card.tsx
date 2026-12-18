import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import type { CategoryView } from "@/lib/supabase/catalog-runtime";
import type { CatalogCategory } from "@/data/categories";
import { Link } from "@/i18n/navigation";

const coverSizes = {
  lead: "(min-width: 1440px) 678px, (min-width: 960px) 54vw, (min-width: 640px) 45vw, 94vw",
  feature: "(min-width: 1440px) 250px, (min-width: 960px) 21vw, (min-width: 640px) 45vw, 94vw",
  collection: "(min-width: 1440px) 408px, (min-width: 960px) 31vw, (min-width: 640px) 46vw, 94vw",
};

type DirectoryCardProps = {
  category: CatalogCategory | CategoryView;
  count: number;
  layout: keyof typeof coverSizes;
};

export function DirectoryCard({ category, count, layout }: DirectoryCardProps) {
  const t = useTranslations("CategoryDirectory");
  const children = useTranslations("Explore.subcategories");
  const { id, slug, image } = category;
  const items = "name" in category ? category.subcategories : category.subcategories.map((sub) => ({ id: sub, name: children(sub) }));
  const titleId = `directory-${layout}-${id}-title`;
  const countId = `directory-${layout}-${id}-count`;

  return (
    <Link
      href={`${routes.categories}/${slug}`}
      className="directory-card"
      data-card-layout={layout}
      aria-labelledby={titleId}
      aria-describedby={countId}
      prefetch={false}
    >
      <div className="directory-card-photo">
        <Image src={image} alt="" sizes={coverSizes[layout]} fill />
      </div>
      <div className="directory-card-content">
        <p className="directory-card-count" id={countId}>{t("listingCount", { count })}</p>
        <div className="directory-card-heading">
          <h3 id={titleId}>{"name" in category ? category.name : t(`categories.${category.id}.name`)}</h3>
          <span className="category-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
        </div>
        <p className="directory-card-description">{"description" in category ? category.description : t(`categories.${category.id}.description`)}</p>
        <ul className="directory-card-subcategories" aria-label={t("subcategories")}>
          {items.slice(0, 2).map((item) => <li key={item.id}>{item.name}</li>)}
        </ul>
      </div>
    </Link>
  );
}
