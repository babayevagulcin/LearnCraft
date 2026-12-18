import { categoryCatalog } from "@/data/categories";
import { courseCities, courseFormats, courseLanguages, courseLevels, instructorTypes, subcategories, getTrainingFormat, type ExploreListing } from "@/data/explore";
import { routes } from "@/config/routes";

export const sorts = ["newest", "priceLow", "priceHigh", "upcoming"] as const;
export const paymentOptions = ["free", "paid"] as const;
export const explorePageSize = 6;
export const filterOptions = {
  category: categoryCatalog.map(({ slug }) => slug),
  subcategory: Object.values(subcategories).flat(),
  city: courseCities,
  format: courseFormats,
  level: courseLevels,
  payment: paymentOptions,
  language: courseLanguages,
  instructorType: instructorTypes,
};

export type SelectFilter = keyof typeof filterOptions;
export type FilterKey = SelectFilter | "minPrice" | "maxPrice";
export type ExploreQuery = Partial<Record<FilterKey | "q", string>> & { sort: (typeof sorts)[number]; page: number };
export type RawExploreQuery = Record<string, string | string[] | undefined>;
export const selectFilters = Object.keys(filterOptions) as SelectFilter[];
export const filterKeys = [...selectFilters, "minPrice", "maxPrice"] as const;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function price(value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed || !/^\d{1,6}(?:\.\d{1,2})?$/.test(trimmed)) return undefined;
  return String(Number(trimmed));
}

export type CatalogQueryOptions = Partial<Record<SelectFilter, readonly string[]>>;

export function parseExploreQuery(raw: RawExploreQuery, options?: CatalogQueryOptions): ExploreQuery {
  const query: ExploreQuery = {
    q: first(raw.q)?.trim().slice(0, 120) || undefined,
    sort: sorts.find((option) => option === first(raw.sort)) ?? "newest",
    page: 1,
  };
  const page = Number(first(raw.page));
  if (Number.isSafeInteger(page) && page > 0) query.page = page;

  for (const key of selectFilters) {
    const value = first(raw[key]);
    query[key] = (options?.[key] ?? filterOptions[key]).find((option) => option === value);
  }
  query.minPrice = price(first(raw.minPrice));
  query.maxPrice = price(first(raw.maxPrice));
  return query;
}

export function exploreParams(query: ExploreQuery) {
  const entries: [string, string][] = (["q", ...filterKeys] as const).flatMap((key) => {
    const value = query[key];
    return value ? [[key, value]] : [];
  });
  if (query.sort !== "newest") entries.push(["sort", query.sort]);
  if (query.page > 1) entries.push(["page", String(query.page)]);
  return Object.fromEntries(entries);
}

export function exploreHref(query: ExploreQuery) {
  return { pathname: routes.explore, query: exploreParams(query) };
}

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replaceAll("ə", "e").replaceAll("ı", "i");
}

export function matchesSearch(label: string, term: string) {
  const value = normalize(label);
  return normalize(term).split(/\s+/).every((word) => value.includes(word));
}

export function matchesFilters(listing: ExploreListing, query: ExploreQuery) {
  return (
    (!query.category || categoryCatalog.find(({ id }) => id === listing.category)?.slug === query.category) &&
    (!query.subcategory || listing.subcategory === query.subcategory) &&
    (!query.city || listing.location === query.city) &&
    (!query.format || getTrainingFormat(listing) === query.format) &&
    (!query.level || listing.level === query.level) &&
    (query.minPrice === undefined || listing.priceAzn >= Number(query.minPrice)) &&
    (query.maxPrice === undefined || listing.priceAzn <= Number(query.maxPrice)) &&
    (!query.payment || (listing.priceAzn === 0 ? "free" : "paid") === query.payment) &&
    (!query.language || listing.languages.some((language) => language === query.language)) &&
    (!query.instructorType || listing.instructorType === query.instructorType)
  );
}

export function sortListings(listings: readonly ExploreListing[], sort: ExploreQuery["sort"], today: string) {
  const newest = (a: ExploreListing, b: ExploreListing) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug);
  return [...listings].sort((a, b) => {
    switch (sort) {
      case "priceLow": return a.priceAzn - b.priceAzn || newest(a, b);
      case "priceHigh": return b.priceAzn - a.priceAzn || newest(a, b);
      case "upcoming":
        return Number(a.startsAt < today) - Number(b.startsAt < today) || a.startsAt.localeCompare(b.startsAt) || newest(a, b);
      default: return newest(a, b);
    }
  });
}
