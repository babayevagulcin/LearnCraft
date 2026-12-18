import { cache } from "react";
import { getTranslations } from "next-intl/server";
import { getCourseDetails } from "@/data/course-details";
import type { Course } from "@/data/home";
import { workshopStart } from "./workshop-calendar";
import { catalogMode } from "./supabase/development-target";
import {
  catalogImage, catalogListing, catalogReference, courseView, curriculumModules, developmentCatalog, developmentCatalogEnabled,
  localized, type CatalogLocale, type CourseView,
} from "./supabase/catalog-runtime";

type ListingKind = "course" | "workshop";
type Photo = { src: string; alt: string };
type Detail = {
  listingId?: string;
  title: string; summary: string; overview: string; categoryName: string; categorySlug: string;
  subcategory?: { id: string; name: string };
  photos: [Photo, ...Photo[]];
  outcomes: string[]; modules: { title: string; description: string }[];
  audience?: string | null; prerequisites?: string | null; materials?: string | null; equipment?: string | null;
  schedule: { starts: Date; minutes: number }[];
  format: "inPerson" | "liveOnline"; languages: string[]; location: string; level: Course["level"];
  weeks?: number; priceAzn: number; places?: number | null;
  instructor: { name: string; center: boolean; slug?: string; bio: string; portrait?: string | null };
  related: readonly (Course | CourseView)[];
};

export const listingExists = cache(async (kind: ListingKind, slug: string, locale: CatalogLocale) => (
  developmentCatalogEnabled() ? Boolean(await catalogListing(kind, slug, locale)) : kind === "course" && Boolean(getCourseDetails(slug))
));

export const listingDetail = cache(async (kind: ListingKind, slug: string, locale: CatalogLocale): Promise<Detail | null> => {
  if (developmentCatalogEnabled()) {
    const found = await catalogListing(kind, slug, locale);
    if (!found) return null;
    const { listing, translation, instructor, images, schedule } = found;
    const [repository, reference] = await Promise.all([developmentCatalog(), catalogReference(locale)]);
    const category = reference.categories.find(({ id }) => id === listing.category_id);
    if (!category) return null;
    const selected = category.subcategories.find(({ id }) => id === listing.subcategory_id);
    const [photos, row, related] = await Promise.all([
      Promise.all(images.map(async (image) => ({
        src: await catalogImage(image.object_path ?? image.asset_path, Boolean(image.object_path)),
        alt: localized(locale, image.alt_az, image.alt_en),
      }))),
      repository.browse({ locale, kind, slug, limit: 1 }),
      kind === "course" ? repository.browse({ locale, kind: "course", category: category.slug, limit: 4 }) : null,
    ]);
    return {
      listingId: catalogMode() === "hosted" ? listing.id : undefined,
      title: translation.title, summary: translation.summary, overview: translation.description,
      categoryName: category.name, categorySlug: category.slug, subcategory: selected,
      photos: photos[0] ? [photos[0], ...photos.slice(1)] : [{ src: category.image, alt: category.name }],
      outcomes: translation.learning_outcomes, modules: curriculumModules(translation.curriculum),
      audience: translation.audience, prerequisites: translation.prerequisites, materials: translation.materials, equipment: translation.equipment,
      schedule: schedule.map((session) => ({
        starts: new Date(session.starts_at),
        minutes: Math.round((Date.parse(session.ends_at) - Date.parse(session.starts_at)) / 60_000),
      })),
      format: listing.format, languages: listing.languages, level: listing.level,
      location: [reference.cities.find(({ value }) => value === listing.city_slug)?.label, listing.venue].filter(Boolean).join(" · "),
      weeks: listing.duration_weeks ?? undefined, priceAzn: listing.price_azn, places: row.listings[0]?.available_places,
      instructor: {
        name: instructor.name, center: instructor.kind === "center", slug: instructor.slug,
        portrait: instructor.portrait_path, bio: localized(locale, instructor.bio_az, instructor.bio_en),
      },
      related: related ? await Promise.all(related.listings.filter((item) => item.id !== listing.id).slice(0, 3)
        .map((item) => courseView(item, reference))) : [],
    };
  }

  const found = kind === "course" ? getCourseDetails(slug) : undefined;
  if (!found) return null;
  const { course, category, instructor } = found;
  const [courses, taxonomy, subcategories, text, instructors] = await Promise.all([
    getTranslations({ locale, namespace: "Courses" }), getTranslations({ locale, namespace: "CategoryDirectory.categories" }),
    getTranslations({ locale, namespace: "Explore.subcategories" }), getTranslations({ locale, namespace: "CourseDetails.content" }),
    getTranslations({ locale, namespace: "Instructors" }),
  ]);
  const content = (key: keyof typeof import("../../messages/az.json")["CourseDetails"]["content"]["pottery"]) => text(`${course.id}.${key}`);
  const categoryLabel = taxonomy(`${category.id}.name`);
  return {
    title: courses(course.id), summary: content("summary"), overview: content("overview"),
    categoryName: categoryLabel, categorySlug: category.slug,
    subcategory: { id: course.subcategory, name: subcategories(course.subcategory) },
    photos: [{ src: course.image, alt: content("coverAlt") }, { src: found.secondaryImage, alt: content("detailAlt") }],
    outcomes: [content("outcomeOne"), content("outcomeTwo")],
    modules: (["One", "Two"] as const).map((module) => ({ title: content(`module${module}`), description: content(`module${module}Description`) })),
    audience: content("audience"), prerequisites: content("prerequisites"), materials: content("bring"), equipment: content("provided"),
    schedule: [{ starts: workshopStart(course.startsAt, found.sessionTime), minutes: found.minutes }],
    format: course.location === "online" ? "liveOnline" : "inPerson", languages: [...course.languages], level: course.level,
    location: [courses(course.location), found.venue].filter(Boolean).join(" · "),
    weeks: course.weeks, priceAzn: course.priceAzn, places: found.places,
    instructor: {
      name: course.instructor, center: course.instructorType === "center", slug: found.profileSlug,
      portrait: instructor?.portrait, bio: instructor ? instructors(instructor.id) : categoryLabel,
    },
    related: found.related,
  };
});
