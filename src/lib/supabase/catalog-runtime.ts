import { connection } from "next/server";
import { cache } from "react";
import { createCatalogRepository, type CatalogFilters } from "./catalog";
import { createPublicSupabaseClient } from "./client";
import type { Database, Json } from "./database.types";
import { catalogMode, hostedDevelopmentConfig } from "./development-target";
import { courseFormats, courseLevels, instructorTypes } from "@/data/explore";
import type { ExploreQuery } from "@/lib/explore-query";
import { quickDateRange, workshopLocalDate, workshopStart } from "@/lib/workshop-calendar";
import type { WorkshopQuery } from "@/lib/workshop-query";

export type CatalogLocale = "az" | "en";
export type CategoryView = {
  id: string; slug: string; image: string; name: string; description: string;
  subcategories: { id: string; name: string }[]; onHome: boolean;
};
export type CourseView = {
  id: string; slug: string; title: string; image: string; categoryName: string;
  instructor: string; locationName: string; online: boolean; weeks: number;
  level: Database["public"]["Enums"]["skill_level"]; priceAzn: number;
};
export type InstructorView = { id: string; slug: string; name: string; portrait: string; specialtyName: string; bio: string };
export type WorkshopView = {
  id: string; slug: string; title: string; summary: string; image: string; categoryName: string;
  date: string; startsAt: Date; durationMinutes: number; organizerName: string;
  locationName: string; online: boolean; priceAzn: number; places?: number;
  state: "available" | "fullyBooked" | "scheduled" | "inProgress" | "completed";
};

export function developmentCatalogEnabled() {
  return catalogMode() !== "fixture";
}

// A separate, explicit loopback endpoint prevents the demo path from reading hosted data.
export function localCatalogConfig(env = process.env) {
  const url = new URL(env.LEARNCRAFT_LOCAL_SUPABASE_URL ?? "http://127.0.0.1:54321");
  if (url.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    || url.port !== "54321" || url.pathname !== "/" || url.username || url.password || url.search || url.hash) {
    throw new Error("The local catalog requires a loopback Supabase endpoint on port 54321");
  }
  return { url: url.origin, key: env.LEARNCRAFT_LOCAL_SUPABASE_PUBLISHABLE_KEY };
}

export const developmentCatalog = cache(async () => {
  await connection();
  const mode = catalogMode();
  if (mode === "fixture") throw new Error("A development catalog has not been enabled");
  const { url, key } = mode === "hosted" ? hostedDevelopmentConfig() : localCatalogConfig();
  return createCatalogRepository(createPublicSupabaseClient(url, key ?? ""));
});

export const catalogReference = cache(async (locale: CatalogLocale) => {
  const repository = await developmentCatalog();
  const [records, cities] = await Promise.all([repository.categories(), repository.cities()]);
  const categories: CategoryView[] = records.map((item) => ({
    id: item.id, slug: item.slug, name: localized(locale, item.name_az, item.name_en),
    image: item.asset_path ?? "/images/studio.webp",
    description: localized(locale, item.description_az ?? "", item.description_en),
    onHome: item.show_on_home,
    subcategories: item.subcategories.map((sub) => ({ id: sub.id, name: localized(locale, sub.name_az, sub.name_en) })),
  }));
  return { categories, cities: cities.map((city) => ({ value: city.slug, label: localized(locale, city.name_az, city.name_en) })) };
});

export type CatalogReference = Awaited<ReturnType<typeof catalogReference>>;
export function catalogQueryOptions(reference: CatalogReference) {
  return {
    category: reference.categories.map(({ slug }) => slug),
    subcategory: reference.categories.flatMap(({ subcategories }) => subcategories.map(({ id }) => id)),
    city: reference.cities.map(({ value }) => value),
  };
}

export const catalogCategory = cache(async (slug: string, locale: CatalogLocale) => (
  (await catalogReference(locale)).categories.find((item) => item.slug === slug)
));

export async function catalogInstructors(repository: Awaited<ReturnType<typeof developmentCatalog>>, reference: CatalogReference,
  locale: CatalogLocale, options: { category?: string; limit?: number } = {}): Promise<InstructorView[]> {
  const { instructors } = await repository.instructors(options);
  return instructors.map((person) => ({
    id: person.slug, slug: person.slug, name: person.name,
    portrait: person.portrait_path ?? "/images/teaching-studio.webp",
    specialtyName: categoryName(reference, person.category_id ?? ""),
    bio: localized(locale, person.bio_az, person.bio_en),
  }));
}

export function localized(locale: CatalogLocale, az: string, en: string | null) {
  return locale === "en" ? en || az : az;
}

export function prices(query: Pick<ExploreQuery, "payment" | "minPrice" | "maxPrice">) {
  const lower = query.minPrice === undefined ? undefined : Number(query.minPrice);
  const upper = query.maxPrice === undefined ? undefined : Number(query.maxPrice);
  return {
    minPrice: query.payment === "paid" ? Math.max(.01, lower ?? 0) : lower,
    maxPrice: query.payment === "free" ? 0 : upper,
  };
}

export function courseFilters(query: ExploreQuery, locale: CatalogLocale): CatalogFilters {
  return {
    locale, kind: "course", query: query.q, category: query.category, subcategory: query.subcategory, city: query.city,
    format: courseFormats.find((item) => item === query.format), level: courseLevels.find((item) => item === query.level),
    instructorKind: instructorTypes.find((item) => item === query.instructorType), language: query.language,
    sort: query.sort, ...prices(query),
  };
}

export function workshopFilters(query: WorkshopQuery, locale: CatalogLocale, now: Date): CatalogFilters {
  const { from, to } = query.period ? quickDateRange(query.period, now) : query;
  const start = from ? workshopStart(from, "00:00").getTime() : undefined;
  const end = to ? workshopStart(to, "00:00").getTime() + 86_400_000 : undefined;
  const past = query.view === "past";
  return {
    locale, kind: "workshop", query: query.q, category: query.category, subcategory: query.subcategory, city: query.city,
    format: courseFormats.find((item) => item === query.format), level: courseLevels.find((item) => item === query.level),
    startsFrom: past ? (start === undefined ? undefined : new Date(start).toISOString()) : new Date(Math.max(now.getTime(), start ?? 0)).toISOString(),
    startsBefore: end === undefined ? undefined : new Date(end).toISOString(),
    completedBefore: past ? now.toISOString() : undefined,
    availableOnly: query.places === "available", fullyBooked: query.places === "fullyBooked",
    sort: query.sort, ...prices(query),
  };
}

type BrowseRow = Database["public"]["Functions"]["browse_catalog"]["Returns"][number];
export function categoryName(reference: CatalogReference, categoryId: string) {
  return reference.categories.find(({ id }) => id === categoryId)?.name ?? "";
}

export async function catalogImage(path: string | null, isStorage: boolean) {
  if (!path) return "/images/studio.webp";
  return isStorage ? (await developmentCatalog()).mediaUrl(path) : path;
}

export async function courseView(row: BrowseRow, reference: CatalogReference): Promise<CourseView> {
  return {
    id: row.id, slug: row.slug, title: row.title, image: await catalogImage(row.image_path, row.image_is_storage),
    categoryName: categoryName(reference, row.category_id), instructor: row.instructor_name,
    online: row.format === "liveOnline",
    locationName: reference.cities.find(({ value }) => value === row.city_slug)?.label ?? row.venue ?? "",
    weeks: row.duration_weeks ?? 0, level: row.level, priceAzn: row.price_azn,
  };
}

export async function workshopView(row: BrowseRow, reference: CatalogReference, now: Date): Promise<WorkshopView | null> {
  if (!row.starts_at || row.duration_minutes === null) return null;
  const startsAt = new Date(row.starts_at);
  const state = startsAt.getTime() + row.duration_minutes * 60_000 <= now.getTime() ? "completed"
    : startsAt < now ? "inProgress" : row.available_places === 0 ? "fullyBooked"
      : row.available_places === null ? "scheduled" : "available";
  return {
    id: row.id, slug: row.slug, title: row.title, summary: row.summary,
    image: await catalogImage(row.image_path, row.image_is_storage), categoryName: categoryName(reference, row.category_id),
    date: workshopLocalDate(startsAt), startsAt, durationMinutes: row.duration_minutes, organizerName: row.instructor_name,
    online: row.format === "liveOnline",
    locationName: [reference.cities.find(({ value }) => value === row.city_slug)?.label, row.venue].filter(Boolean).join(" · "),
    priceAzn: row.price_azn, state, places: row.available_places ?? undefined,
  };
}

export async function workshopViews(rows: BrowseRow[], reference: CatalogReference, now: Date) {
  return (await Promise.all(rows.map((row) => workshopView(row, reference, now)))).filter((item) => item !== null);
}

export function curriculumModules(json: Json) {
  if (!Array.isArray(json)) return [];
  return json.flatMap((item) => item && !Array.isArray(item) && typeof item === "object" &&
    typeof item.title === "string" && typeof item.description === "string"
    ? [{ title: item.title, description: item.description }] : []);
}

export const catalogListing = cache(async (kind: "course" | "workshop", slug: string, locale: CatalogLocale) => (
  (await developmentCatalog()).getListing(kind, slug, locale)
));
