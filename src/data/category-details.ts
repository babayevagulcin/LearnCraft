import { categoryCatalog, type CatalogCategory, type CategoryId } from "./categories";
import { exploreListings } from "./explore";
import { instructors, upcomingWorkshops } from "./home";

const relatedIds = {
  fashion: ["fiber", "leathercraft", "jewelry"],
  ceramics: ["painting", "crafts", "traditionalArts"],
  painting: ["calligraphy", "photography", "ceramics"],
  jewelry: ["leathercraft", "crafts", "traditionalArts"],
  fiber: ["fashion", "traditionalArts", "crafts"],
  crafts: ["floristry", "woodcraft", "painting"],
  woodcraft: ["leathercraft", "crafts", "ceramics"],
  leathercraft: ["woodcraft", "fashion", "jewelry"],
  floristry: ["crafts", "photography", "painting"],
  calligraphy: ["painting", "traditionalArts", "crafts"],
  photography: ["painting", "fashion", "floristry"],
  traditionalArts: ["fiber", "ceramics", "calligraphy"],
} as const satisfies Record<CategoryId, readonly CategoryId[]>;

const categoriesById = new Map(categoryCatalog.map((category) => [category.id, category]));

export function findCategoryBySlug(slug: string) {
  return categoryCatalog.find((category) => category.slug === slug);
}

// Fixture-backed data access. Page components depend on the category and its
// relations, so the implementation can be replaced with a database query later.
export function getCategoryDetails(category: CatalogCategory, today: string) {
  const counts = new Map<CategoryId, number>();
  for (const listing of exploreListings) counts.set(listing.category, (counts.get(listing.category) ?? 0) + 1);

  return {
    listings: exploreListings.filter((listing) => listing.category === category.id),
    workshops: upcomingWorkshops
      .filter((workshop) => workshop.category === category.id && workshop.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date)),
    instructors: instructors.filter((instructor) => instructor.specialty === category.id),
    related: relatedIds[category.id].flatMap((id) => {
      const relatedCategory = categoriesById.get(id);
      return relatedCategory ? [{ category: relatedCategory, count: counts.get(id) ?? 0 }] : [];
    }),
  };
}
