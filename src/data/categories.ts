type CategoryDefinition = Readonly<{
  id: string;
  slug: string;
  image: string;
  subcategories: readonly string[];
  onHome: boolean;
}>;

// Stable category and child identifiers are shared by browsing, filtering, and listing fixtures.
export const categoryCatalog = [
  { id: "fashion", slug: "fashion-design", image: "/images/fashion.webp", subcategories: ["patternDrafting", "sewing"], onHome: true },
  { id: "ceramics", slug: "ceramics-pottery", image: "/images/ceramics.webp", subcategories: ["wheelThrowing", "handBuilding"], onHome: true },
  { id: "painting", slug: "painting-illustration", image: "/images/painting.webp", subcategories: ["watercolor", "illustration"], onHome: true },
  { id: "jewelry", slug: "jewelry-accessories", image: "/images/jewelry.webp", subcategories: ["beading", "metalwork"], onHome: true },
  { id: "fiber", slug: "knitting-fiber-arts", image: "/images/fiber.webp", subcategories: ["knitting", "embroidery"], onHome: true },
  { id: "crafts", slug: "handmade-crafts", image: "/images/crafts.webp", subcategories: ["paperCraft", "printmaking"], onHome: true },
  { id: "woodcraft", slug: "woodcraft", image: "/images/categories/woodcraft.webp", subcategories: ["carving", "joinery"], onHome: false },
  { id: "leathercraft", slug: "leathercraft", image: "/images/categories/leathercraft.webp", subcategories: ["saddleStitching", "leatherAccessories"], onHome: false },
  { id: "floristry", slug: "floristry-decoration", image: "/images/categories/floristry.webp", subcategories: ["flowerArranging", "eventDecor"], onHome: false },
  { id: "calligraphy", slug: "calligraphy-lettering", image: "/images/categories/calligraphy.webp", subcategories: ["penCalligraphy", "handLettering"], onHome: false },
  { id: "photography", slug: "photography", image: "/images/categories/photography.webp", subcategories: ["cameraBasics", "photoComposition"], onHome: false },
  { id: "traditionalArts", slug: "azerbaijani-traditional-arts", image: "/images/categories/traditional-arts.webp", subcategories: ["carpetWeaving", "kelaghayi"], onHome: false },
] as const satisfies readonly CategoryDefinition[];

export type CatalogCategory = (typeof categoryCatalog)[number];
export type CategoryId = CatalogCategory["id"];
export type SubcategoryId = CatalogCategory["subcategories"][number];

export const homeCategories = categoryCatalog.filter((category) => category.onHome === true);
export type HomeCategoryId = (typeof homeCategories)[number]['id'];
