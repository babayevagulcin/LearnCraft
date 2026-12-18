import { useTranslations } from "next-intl";
import { categoryCatalog } from "@/data/categories";
import { courseCities, courseFormats, courseLevels } from "@/data/explore";
import type { CatalogReference } from "@/lib/supabase/catalog-runtime";
import { Link } from "@/i18n/navigation";
import { placeOptions, workshopFilterKeys, workshopParams, workshopsHref, type WorkshopQuery } from "@/lib/workshop-query";

export function WorkshopHiddenFields({ query, exclude }: { query: WorkshopQuery; exclude: readonly string[] }) {
  return Object.entries(workshopParams({ ...query, page: 1, workshop: undefined }))
    .filter(([name]) => !exclude.includes(name))
    .map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />);
}

export function WorkshopFilters({ action, query, reference }: { action: string; query: WorkshopQuery; reference?: CatalogReference }) {
  const t = useTranslations("WorkshopEvents");
  const course = useTranslations("Courses");
  const category = useTranslations("CategoryDirectory.categories");
  const subcategory = useTranslations("Explore.subcategories");
  const choices = {
    category: reference?.categories.map(({ slug, name }) => ({ value: slug, label: name })) ?? categoryCatalog.map(({ id, slug }) => ({ value: slug, label: category(`${id}.name`) })),
    city: reference?.cities ?? courseCities.map((value) => ({ value, label: course(value) })),
    format: courseFormats.map((value) => ({ value, label: t(`format.${value}`) })),
    level: courseLevels.map((value) => ({ value, label: course(value) })),
    payment: [{ value: "free", label: course("free") }, { value: "paid", label: t("paid") }],
    places: placeOptions.map((value) => ({ value, label: t(`placeOption.${value}`) })),
  };
  const selects = ["category", "subcategory", "city", "format", "level", "payment", "places"] as const;

  return (
    <form action={action} method="get" className="event-filter-form">
      <WorkshopHiddenFields query={query} exclude={workshopFilterKeys} />
      <div className="event-filter-grid">
        {selects.filter((key) => key !== "places" || query.view !== "past").map((key) => (
          <label className="event-field" key={key}>
            <span>{t(`field.${key}`)}</span>
            <select name={key} defaultValue={query[key] ?? ""}>
              <option value="">{t("any")}</option>
              {key === "subcategory" && reference ? reference.categories.map((item) => (
                <optgroup key={item.id} label={item.name}>
                  {item.subcategories.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}
                </optgroup>
              )) : key === "subcategory" ? categoryCatalog.map(({ id, subcategories }) => (
                <optgroup key={id} label={category(`${id}.name`)}>
                  {subcategories.map((value) => <option value={value} key={value}>{subcategory(value)}</option>)}
                </optgroup>
              )) : choices[key].map(({ value, label }) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
        ))}
        <fieldset className="event-filter-range">
          <legend>{t("dateRange")}</legend>
          <div>
            {(["from", "to"] as const).map((key) => (
              <label key={key} className="event-field">
                <span>{t(`field.${key}`)}</span>
                <input type="date" name={key} defaultValue={query[key]} />
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="event-filter-range">
          <legend>{t("priceRange")}</legend>
          <div>
            {(["minPrice", "maxPrice"] as const).map((key) => (
              <label key={key} className="event-field">
                <span>{t(`field.${key}`)}</span>
                <input type="number" inputMode="decimal" name={key} min={0} max={999999.99} step={0.01} defaultValue={query[key]} />
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="event-filter-actions">
        <button className="button button-primary" type="submit">{t("apply")}</button>
        <Link href={workshopsHref({ page: 1, sort: query.sort, view: query.view, q: query.q })}>{t("clear")}</Link>
      </div>
    </form>
  );
}
