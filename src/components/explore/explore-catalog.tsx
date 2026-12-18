import { ChevronLeft, ChevronRight, Search, SearchX, X } from "lucide-react";
import { useTranslations, useFormatter } from "next-intl";
import { routes } from "@/config/routes";
import type { CatalogReference, CourseView } from "@/lib/supabase/catalog-runtime";
import type { ExploreListing } from "@/data/explore";
import { Link } from "@/i18n/navigation";
import { exploreHref, exploreParams, filterKeys, type ExploreQuery } from "@/lib/explore-query";
import { CourseCard } from "@/components/home/course-card";
import { ExploreFilterDrawer, ExploreSort } from "./explore-controls";
import { ExploreFilterForm, ExploreHiddenFields, useExploreChoices } from "./explore-filters";

type CatalogProps = {
  action: string;
  query: ExploreQuery;
  listings: readonly (ExploreListing | CourseView)[];
  reference?: CatalogReference;
  total: number;
  pageCount: number;
  searchHasMatches: boolean;
};

export function ExploreCatalog({ action, query, listings, total, pageCount, searchHasMatches, reference }: CatalogProps) {
  const t = useTranslations("Explore");
  const nav = useTranslations("Navigation");
  const formatter = useFormatter();
  const choices = useExploreChoices(reference);
  const active = filterKeys.flatMap((key) => {
    const value = query[key];
    if (value === undefined) return [];
    const label = key === "minPrice" || key === "maxPrice"
      ? `${t(`filter.${key}`)} ${formatter.number(Number(value))}`
      : choices[key].find((option) => option.value === value)?.label ?? value;
    return [{ key, label }];
  });

  const clearFilters = exploreHref({ q: query.q, sort: query.sort, page: 1 });
  const noSearch = Boolean(query.q) && !searchHasMatches;
  const controlKey = JSON.stringify(exploreParams({ ...query, page: 1 }));
  const fields = <ExploreFilterForm key={controlKey} action={action} query={query} choices={choices} reference={reference} />;

  return (
    <div className="explore-page">
      <header className="explore-intro">
        <div className="site-container">
          <nav className="explore-breadcrumb" aria-label={t("breadcrumb")}>
            <Link href={routes.home}>{nav("home")}</Link>
            <ChevronRight size={15} aria-hidden="true" />
            <span aria-current="page">{nav("explore")}</span>
          </nav>
          <h1>{t("heading")}</h1>
          <p>{t("description")}</p>
          <form key={controlKey} className="explore-search" action={action} method="get" role="search" aria-label={t("searchLabel")}>
            <ExploreHiddenFields query={query} exclude={["q"]} />
            <label className="search-field">
              <Search size={20} aria-hidden="true" />
              <span className="sr-only">{t("searchLabel")}</span>
              <input name="q" type="search" defaultValue={query.q} maxLength={120} placeholder={t("placeholder")} />
            </label>
            <button type="submit" className="button button-primary">{t("searchAction")}</button>
          </form>
        </div>
      </header>

      <div className="site-container explore-layout">
        <aside className="explore-sidebar" aria-labelledby="explore-filter-title">
          <h2 id="explore-filter-title">{t("filters")}</h2>
          {fields}
        </aside>
        <section className="explore-results" aria-labelledby="explore-results-title">
          <div className="explore-toolbar">
            <div>
              <h2 id="explore-results-title">
                {query.q ? t("resultsFor", { count: total, term: query.q }) : t("results", { count: total })}
              </h2>
              <p>{t("sample")}</p>
            </div>
            <div className="explore-tools">
              <ExploreFilterDrawer count={active.length}>{fields}</ExploreFilterDrawer>
              <form key={controlKey} action={action} method="get" className="explore-sort">
                <ExploreHiddenFields query={query} exclude={["sort"]} />
                <ExploreSort value={query.sort} />
              </form>
            </div>
          </div>

          {active.length > 0 && (
            <ul className="explore-chips" aria-label={t("activeFilters")}>
              {active.map(({ key, label }) => (
                <li key={key}>
                  <Link href={exploreHref({ ...query, [key]: undefined, page: 1 })} aria-label={t("remove", { filter: label })}>
                    {label}<X size={14} aria-hidden="true" />
                  </Link>
                </li>
              ))}
              <li><Link className="explore-clear-chip" href={clearFilters}>{t("clear")}</Link></li>
            </ul>
          )}

          {listings.length ? (
            <ul className="explore-grid">
              {listings.map((listing) => (
                <li key={listing.slug}>
                  <CourseCard course={listing} sizes="(min-width: 1400px) 320px, (min-width: 1100px) 25vw, (min-width: 680px) 46vw, 94vw" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="explore-empty">
              <SearchX size={29} aria-hidden="true" />
              <h3>{t(noSearch ? "noSearch" : "noFilters")}</h3>
              <p>{t(noSearch ? "noSearchDescription" : "noFiltersDescription")}</p>
              <Link className="button button-outline" href={noSearch ? exploreHref({ ...query, q: undefined, page: 1 }) : clearFilters}>
                {t(noSearch ? "clearSearch" : "clear")}
              </Link>
            </div>
          )}

          {pageCount > 1 && (
            <nav className="explore-pagination" aria-label={t("pagination")}>
              {query.page > 1 && (
                <Link href={exploreHref({ ...query, page: query.page - 1 })}>
                  <ChevronLeft size={16} aria-hidden="true" />{t("previous")}
                </Link>
              )}
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
                <Link key={page} href={exploreHref({ ...query, page })} aria-label={t("page", { page })} aria-current={page === query.page ? "page" : undefined}>
                  {formatter.number(page)}
                </Link>
              ))}
              {query.page < pageCount && (
                <Link href={exploreHref({ ...query, page: query.page + 1 })}>
                  {t("next")}<ChevronRight size={16} aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
