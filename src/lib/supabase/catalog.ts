import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicSupabaseClient } from "./client";
import type { Database } from "./database.types";

type Schema = Database["public"];
type ListingKind = Schema["Enums"]["listing_kind"];
type Locale = "az" | "en";

export type CatalogFilters = {
  locale: Locale;
  query?: string;
  kind?: ListingKind;
  category?: string;
  subcategory?: string;
  city?: string;
  format?: Schema["Enums"]["delivery_format"];
  level?: Schema["Enums"]["skill_level"];
  language?: string;
  instructorKind?: Schema["Enums"]["instructor_kind"];
  minPrice?: number;
  maxPrice?: number;
  startsFrom?: string;
  startsBefore?: string;
  availableOnly?: boolean;
  fullyBooked?: boolean;
  completedBefore?: string;
  slug?: string;
  sort?: "newest" | "priceLow" | "priceHigh" | "upcoming" | "soonest" | "latest";
  limit?: number;
  offset?: number;
};

function checked<T>(result: { data: T; error: { code: string } | null }, operation: string): NonNullable<T> {
  if (result.error) throw new Error(`Supabase catalog read failed (${operation}, ${result.error.code})`);
  if (result.data == null) throw new Error(`Supabase catalog read returned no data (${operation})`);
  return result.data;
}

export function createCatalogRepository(client: SupabaseClient<Database> = createPublicSupabaseClient()) {
  return {
    async browse(filters: CatalogFilters) {
      const parameters = {
        p_locale: filters.locale, p_query: filters.query ?? "", p_kind: filters.kind ?? null,
        p_category: filters.category ?? null, p_subcategory: filters.subcategory ?? null, p_city: filters.city ?? null,
        p_format: filters.format ?? null, p_level: filters.level ?? null, p_language: filters.language ?? null,
        p_instructor_kind: filters.instructorKind ?? null, p_min_price: filters.minPrice ?? null,
        p_max_price: filters.maxPrice ?? null, p_starts_from: filters.startsFrom ?? null,
        p_starts_before: filters.startsBefore ?? null, p_available_only: filters.availableOnly ?? false,
        p_fully_booked: filters.fullyBooked ?? false, p_completed_before: filters.completedBefore ?? null, p_slug: filters.slug ?? null,
        p_sort: filters.sort ?? "newest", p_limit: filters.limit ?? 12, p_offset: filters.offset ?? 0,
      };
      const rows = checked(await client.rpc("browse_catalog", parameters), "browse listings");
      // The window count has no row to attach to when an offset overshoots the last page.
      const firstPage = rows.length === 0 && parameters.p_offset > 0
        ? checked(await client.rpc("browse_catalog", { ...parameters, p_limit: 1, p_offset: 0 }), "count listings")
        : rows;
      return { listings: rows, total: firstPage[0]?.total_count ?? 0 };
    },

    async getListing(kind: ListingKind, slug: string, locale: Locale) {
      const { data: listing, error } = await client.from("listings").select("*")
        .eq("kind", kind).eq("slug", slug).eq("status", "published").lte("published_at", new Date().toISOString())
        .maybeSingle();
      if (error) throw new Error(`Supabase catalog read failed (load listing, ${error.code})`);
      if (!listing) return null;

      const [translations, imageRows, scheduleRows, organizers] = await Promise.all([
        client.from("listing_translations").select("*").eq("listing_id", listing.id).in("locale", [locale, "az"]),
        client.from("listing_images").select("*").eq("listing_id", listing.id).order("position"),
        client.from("listing_schedules").select("*").eq("listing_id", listing.id).order("starts_at"),
        client.from("instructors").select("slug,name,kind,bio_az,bio_en,city_slug,category_id,portrait_path")
          .eq("id", listing.instructor_id).eq("status", "approved").maybeSingle(),
      ]);
      const copy = checked(translations, "load translations");
      const translation = copy.find((record) => record.locale === locale) ?? copy.find((record) => record.locale === "az");
      const { data: instructor, error: instructorError } = organizers;
      if (instructorError) throw new Error(`Supabase catalog read failed (load instructor, ${instructorError.code})`);
      if (!translation || !instructor) return null;
      return {
        listing, translation, instructor,
        images: checked(imageRows, "load images"),
        schedule: checked(scheduleRows, "load schedule"),
      };
    },

    async categoryCounts() {
      return checked(await client.rpc("catalog_category_counts"), "count category courses");
    },

    async categories() {
      const [categories, children] = await Promise.all([
        client.from("categories").select("*").order("name_az"),
        client.from("subcategories").select("*").order("name_az"),
      ]);
      const subcategories = checked(children, "load subcategories");
      return checked(categories, "load categories").map((category) => ({
        ...category,
        subcategories: subcategories.filter((item) => item.category_id === category.id),
      }));
    },

    async instructors({ category, offset = 0, limit = 24 }: { category?: string; offset?: number; limit?: number } = {}) {
      let query = client.from("instructors").select("slug,name,kind,bio_az,bio_en,city_slug,category_id,portrait_path", { count: "exact" })
        .eq("status", "approved");
      if (category) query = query.eq("category_id", category);
      const take = Math.min(60, Math.max(1, limit));
      const start = Math.max(0, offset);
      const result = await query.order("name").order("slug").range(start, start + take - 1);
      return { instructors: checked(result, "load instructors"), total: result.count ?? 0 };
    },

    async cities() {
      return checked(await client.from("cities").select("*").order("name_az"), "load cities");
    },

    async mediaUrl(objectPath: string, expiresIn = 120) {
      const response = await client.storage.from("listing-media").createSignedUrl(objectPath, Math.min(300, Math.max(15, expiresIn)));
      if (response.error) throw new Error("Supabase catalog read failed (sign listing image)");
      return response.data.signedUrl;
    },

    async statistics() {
      return checked(await client.rpc("catalog_statistics").single(), "load statistics");
    },
  };
}
