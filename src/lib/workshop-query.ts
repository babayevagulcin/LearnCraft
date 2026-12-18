import { routes } from "@/config/routes";
import { categoryCatalog } from "@/data/categories";
import { type WorkshopListing } from "@/data/workshop-events";
import { parseExploreQuery, type RawExploreQuery, type CatalogQueryOptions } from "./explore-query";
import { quickDates, quickDateRange, validCalendarDate, type QuickDate } from "./workshop-calendar";

export const workshopSorts = ["soonest", "latest", "priceLow", "priceHigh"] as const;
export const placeOptions = ["available", "fullyBooked"] as const;
export const workshopFilterKeys = ["category", "subcategory", "city", "format", "level", "payment", "minPrice", "maxPrice", "from", "to", "places"] as const;
type WorkshopFilter = (typeof workshopFilterKeys)[number];

export type WorkshopQuery = Partial<Record<WorkshopFilter | "q" | "workshop", string>> & {
  period?: QuickDate;
  sort: (typeof workshopSorts)[number];
  view: "upcoming" | "past";
  page: number;
};

export function parseWorkshopQuery(raw: RawExploreQuery, options?: CatalogQueryOptions): WorkshopQuery {
  const base = parseExploreQuery(raw, options);
  const value = (key: string) => Array.isArray(raw[key]) ? raw[key][0] : raw[key];
  const from = validCalendarDate(value("from"));
  const to = validCalendarDate(value("to"));
  const view = value("view") === "past" ? "past" : "upcoming";
  return {
    q: base.q, category: base.category, subcategory: base.subcategory, city: base.city,
    format: base.format, level: base.level, payment: base.payment, minPrice: base.minPrice,
    maxPrice: base.maxPrice, from, to,
    places: view === "past" ? undefined : placeOptions.find((option) => option === value("places")),
    period: from || to || view === "past" ? undefined : quickDates.find((date) => date === value("period")),
    workshop: value("workshop"),
    sort: workshopSorts.find((option) => option === value("sort")) ?? (view === "past" ? "latest" : "soonest"),
    page: base.page, view,
  };
}

export function workshopParams(query: WorkshopQuery) {
  const values: Record<string, string> = {};
  for (const key of ["q", ...workshopFilterKeys, "period", "workshop"] as const) {
    const value = query[key];
    if (value) values[key] = value;
  }
  if (query.view === "past") values.view = "past";
  if (query.sort !== (query.view === "past" ? "latest" : "soonest")) values.sort = query.sort;
  if (query.page > 1) values.page = String(query.page);
  return values;
}

export function workshopsHref(query: WorkshopQuery) {
  return { pathname: routes.workshops, query: workshopParams(query) };
}

export function filterWorkshopListings(listings: readonly WorkshopListing[], query: WorkshopQuery, now: Date) {
  const { from, to } = query.period ? quickDateRange(query.period, now) : query;
  const category = categoryCatalog.find(({ slug }) => slug === query.category)?.id;
  return listings.filter((listing) => {
    const inView = query.view === "past" ? listing.state === "completed" : listing.startsAt >= now;
    return inView &&
      (!category || listing.category === category) &&
      (!query.subcategory || listing.subcategory === query.subcategory) &&
      (!query.city || (listing.place.format === "inPerson" && listing.place.city === query.city)) &&
      (!query.format || listing.place.format === query.format) &&
      (!query.level || listing.level === query.level) &&
      (!query.payment || (listing.priceAzn === 0 ? "free" : "paid") === query.payment) &&
      (query.minPrice === undefined || listing.priceAzn >= Number(query.minPrice)) &&
      (query.maxPrice === undefined || listing.priceAzn <= Number(query.maxPrice)) &&
      (!from || listing.date >= from) &&
      (!to || listing.date <= to) &&
      (!query.places || listing.state === query.places);
  });
}

export function sortWorkshopListings(listings: readonly WorkshopListing[], sort: WorkshopQuery["sort"]) {
  const date = (a: WorkshopListing, b: WorkshopListing) => a.startsAt.getTime() - b.startsAt.getTime();
  return [...listings].sort((a, b) => {
    const byDate = sort === "latest" ? date(b, a) : date(a, b);
    if (sort === "priceLow") return a.priceAzn - b.priceAzn || byDate;
    if (sort === "priceHigh") return b.priceAzn - a.priceAzn || byDate;
    return byDate || a.slug.localeCompare(b.slug);
  });
}
