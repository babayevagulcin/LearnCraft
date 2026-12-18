import { useTranslations } from "next-intl";
import { categoryCatalog, type CatalogCategory } from "@/data/categories";
import { courseCities, courseFormats, courseLanguages, courseLevels, instructorTypes, subcategories } from "@/data/explore";
import type { CatalogReference } from "@/lib/supabase/catalog-runtime";
import { Link } from "@/i18n/navigation";
import { exploreHref, exploreParams, filterKeys, paymentOptions, type ExploreQuery, type SelectFilter } from "@/lib/explore-query";

type Choice = { value: string; label: string };

function useCategoryFilterName() {
  const home = useTranslations("Categories");
  const directory = useTranslations("CategoryDirectory.categories");
  return (category: CatalogCategory) => category.onHome ? home(category.id) : directory(`${category.id}.name`);
}

export function useExploreChoices(reference?: CatalogReference) {
  const t = useTranslations("Explore");
  const courses = useTranslations("Courses");
  const categoryName = useCategoryFilterName();

  return {
    category: reference?.categories.map(({ slug, name }) => ({ value: slug, label: name })) ?? categoryCatalog.map((category) => ({ value: category.slug, label: categoryName(category) })),
    subcategory: reference?.categories.flatMap(({ subcategories }) => subcategories.map(({ id, name }) => ({ value: id, label: name }))) ?? categoryCatalog.flatMap(({ id }) => subcategories[id].map((value) => ({ value, label: t(`subcategories.${value}`) }))),
    city: reference?.cities ?? courseCities.map((value) => ({ value, label: courses(value) })),
    format: courseFormats.map((value) => ({ value, label: t(value) })),
    level: courseLevels.map((value) => ({ value, label: courses(value) })),
    payment: paymentOptions.map((value) => ({ value, label: value === "free" ? courses(value) : t(value) })),
    language: courseLanguages.map((value) => ({ value, label: t(`language.${value}`) })),
    instructorType: instructorTypes.map((value) => ({ value, label: t(value) })),
  } satisfies Record<SelectFilter, Choice[]>;
}

export function ExploreHiddenFields({ query, exclude }: { query: ExploreQuery; exclude: readonly string[] }) {
  return Object.entries(exploreParams({ ...query, page: 1 }))
    .filter(([name]) => !exclude.includes(name))
    .map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />);
}

type FilterFormProps = {
  action: string;
  query: ExploreQuery;
  choices: ReturnType<typeof useExploreChoices>;
  reference?: CatalogReference;
};

export function ExploreFilterForm({ action, query, choices, reference }: FilterFormProps) {
  const t = useTranslations("Explore");
  const categoryName = useCategoryFilterName();
  const active = filterKeys.some((key) => query[key] !== undefined);
  const beforePrice = ["category", "subcategory", "city", "format", "level"] as const;
  const afterPrice = ["payment", "language", "instructorType"] as const;

  function renderSelect(name: SelectFilter) {
    return (
      <label className="explore-field" key={name}>
        <span>{t(`filter.${name}`)}</span>
        <select name={name} defaultValue={query[name] ?? ""}>
          <option value="">{t("any")}</option>
          {name === "subcategory" && reference ? reference.categories.map((category) => (
            <optgroup key={category.id} label={category.name}>
              {category.subcategories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </optgroup>
          )) : name === "subcategory" ? categoryCatalog.map((category) => (
            <optgroup key={category.id} label={categoryName(category)}>
              {category.subcategories.map((value) => <option key={value} value={value}>{t(`subcategories.${value}`)}</option>)}
            </optgroup>
          )) : choices[name].map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    );
  }

  return (
    <form action={action} method="get" className="explore-filter-form">
      <ExploreHiddenFields query={query} exclude={filterKeys} />
      {beforePrice.map(renderSelect)}
      <fieldset className="explore-price-range">
        <legend>{t("priceRange")}</legend>
        <div>
          {(["minPrice", "maxPrice"] as const).map((name) => (
            <label className="explore-field" key={name}>
              <span>{t(`filter.${name}`)}</span>
              <input name={name} type="number" inputMode="decimal" min={0} max={999999.99} step={0.01} defaultValue={query[name]} placeholder="–" />
            </label>
          ))}
        </div>
      </fieldset>
      {afterPrice.map(renderSelect)}
      <div className="explore-filter-actions">
        <button type="submit" className="button button-primary">{t("apply")}</button>
        {active && <Link href={exploreHref({ q: query.q, sort: query.sort, page: 1 })}>{t("clear")}</Link>}
      </div>
    </form>
  );
}
