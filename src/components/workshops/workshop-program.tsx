import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { WorkshopCard } from "@/components/home/workshops";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { routes } from "@/config/routes";
import type { CatalogReference, WorkshopView } from "@/lib/supabase/catalog-runtime";
import type { WorkshopListing } from "@/data/workshop-events";
import { Link } from "@/i18n/navigation";
import { quickDates, workshopTimeZone } from "@/lib/workshop-calendar";
import { workshopFilterKeys, workshopParams, workshopsHref, type WorkshopQuery } from "@/lib/workshop-query";
import { WorkshopFilterDrawer, WorkshopSort } from "./workshop-controls";
import { WorkshopFilters, WorkshopHiddenFields } from "./workshop-filters";

type ProgramProps = {
  action: string;
  query: WorkshopQuery;
  featured?: WorkshopListing | WorkshopView;
  reference?: CatalogReference;
  listings: readonly (WorkshopListing | WorkshopView)[];
  total: number;
  pageCount: number;
  hasProgram: boolean;
};

export function WorkshopProgram({ action, query, featured, listings, total, pageCount, hasProgram, reference }: ProgramProps) {
  const t = useTranslations("WorkshopEvents");
  const nav = useTranslations("Navigation");
  const f = useFormatter();
  const filterCount = workshopFilterKeys.filter((key) => query[key] !== undefined).length;
  const controlsKey = JSON.stringify(workshopParams({ ...query, page: 1 }));
  const fields = <WorkshopFilters key={controlsKey} action={action} query={query} reference={reference} />;
  const isPast = query.view === "past";
  const groups = new Map<string, (WorkshopListing | WorkshopView)[]>();
  for (const item of listings) {
    const group = query.sort === "priceLow" || query.sort === "priceHigh" ? "" : item.date.slice(0, 7);
    const groupItems = groups.get(group);
    if (groupItems) groupItems.push(item);
    else groups.set(group, [item]);
  }

  return (
    <div className="workshop-program">
      <header className="event-intro">
        <div className="site-container">
          <nav className="event-breadcrumb" aria-label={t("breadcrumb")}>
            <Link href={routes.home}>{nav("home")}</Link>
            <ChevronRight size={15} aria-hidden="true" />
            <span aria-current="page">{nav("workshops")}</span>
          </nav>
          <div className="event-intro-copy">
            <h1>{t("heading")}</h1>
            <p>{t("description")}</p>
            <a className="event-text-link event-program-jump" href="#workshop-schedule">
              {t("browseSchedule")}<ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          {featured && (
            <section className="event-feature" aria-label={t("featured")}>
              <p className="event-feature-label">{t("featured")}</p>
              <WorkshopCard event={featured} featured />
            </section>
          )}
        </div>
      </header>

      <div className="site-container event-content">
        <section id="workshop-schedule" aria-labelledby="event-program-title">
          <header className="event-program-heading">
            <div>
              <h2 id="event-program-title">{t(isPast ? "archive" : "catalog")}</h2>
              <p>{t("sampleNote")} {t("timeZone")}</p>
            </div>
            <Link className="event-text-link" href={workshopsHref({ view: isPast ? "upcoming" : "past", sort: isPast ? "soonest" : "latest", page: 1 })}>
              {t(isPast ? "backUpcoming" : "archive")}
            </Link>
          </header>

          <div className="event-discovery-controls">
            <form key={controlsKey} className="event-search" action={action} method="get" role="search" aria-label={t("searchLabel")}>
              <WorkshopHiddenFields query={query} exclude={["q"]} />
              <label className="search-field">
                <Search size={19} aria-hidden="true" />
                <span className="sr-only">{t("searchLabel")}</span>
                <input name="q" type="search" maxLength={120} defaultValue={query.q} placeholder={t("searchPlaceholder")} />
              </label>
              <button className="button button-primary" type="submit">{t("search")}</button>
            </form>
            <WorkshopFilterDrawer count={filterCount}>{fields}</WorkshopFilterDrawer>
            <form key={`sort-${controlsKey}`} className="event-sort" action={action} method="get">
              <WorkshopHiddenFields query={query} exclude={["sort"]} />
              <WorkshopSort value={query.sort} />
            </form>
          </div>

          {!isPast && (
            <nav className="event-quick-dates" aria-label={t("dateNav")}>
              <Link aria-current={!query.period && !query.from && !query.to ? "true" : undefined}
                href={workshopsHref({ ...query, period: undefined, from: undefined, to: undefined, workshop: undefined, page: 1 })}>
                {t("allDates")}
              </Link>
              {quickDates.map((period) => (
                <Link key={period} aria-current={query.period === period ? "true" : undefined}
                  href={workshopsHref({ ...query, period, from: undefined, to: undefined, workshop: undefined, page: 1 })}>
                  {t(`period.${period}`)}
                </Link>
              ))}
            </nav>
          )}

          <details className="event-desktop-filters" open={filterCount > 0 || undefined}>
            <summary><SlidersHorizontal size={17} aria-hidden="true" />{filterCount ? t("filtersCount", { count: filterCount }) : t("filters")}</summary>
            {fields}
          </details>

          <p className="event-results-count">{t("count", { count: total })}</p>

          {groups.size ? Array.from(groups, ([key, events]) => (
            <div className="event-month" key={key}>
              {key && <h3>{f.dateTime(events[0].startsAt, { timeZone: workshopTimeZone, month: "long", year: "numeric" })}</h3>}
              <ul className="event-grid">
                {events.map((event) => <li key={event.slug}><WorkshopCard event={event} /></li>)}
              </ul>
            </div>
          )) : (
            <div className="event-state">
              <h3>{t(hasProgram ? "noResults" : "empty")}</h3>
              <p>{t(hasProgram ? "noResultsDescription" : "emptyDescription")}</p>
              {hasProgram
                ? <Link className="button button-outline" href={workshopsHref({ view: query.view, sort: query.sort, page: 1 })}>{t("clear")}</Link>
                : <Link className="button button-outline" href={routes.explore}>{t("explore")}</Link>}
            </div>
          )}

          {pageCount > 1 && (
            <nav className="event-pagination" aria-label={t("pagination")}>
              {query.page > 1 && (
                <Link href={workshopsHref({ ...query, page: query.page - 1 })}><ChevronLeft size={16} aria-hidden="true" />{t("previous")}</Link>
              )}
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
                <Link key={page} href={workshopsHref({ ...query, page })} aria-current={page === query.page ? "page" : undefined} aria-label={t("page", { page })}>{f.number(page)}</Link>
              ))}
              {query.page < pageCount && (
                <Link href={workshopsHref({ ...query, page: query.page + 1 })}>{t("next")}<ChevronRight size={16} aria-hidden="true" /></Link>
              )}
            </nav>
          )}
        </section>

        <ScrollReveal as="section" className="event-organizer-cta" aria-labelledby="event-cta-title" distance={24}>
          <div>
            <h2 id="event-cta-title">{t("ctaTitle")}</h2>
            <p>{t("ctaDescription")}</p>
          </div>
          <Link className="button button-cta" href={routes.instructorApply}>{t("ctaAction")} <ArrowRight className="button-arrow" size={17} aria-hidden="true" /></Link>
        </ScrollReveal>
      </div>
    </div>
  );
}
