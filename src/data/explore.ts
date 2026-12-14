import { categoryCatalog, type SubcategoryId } from "./categories";
import { featuredCourses, type Course } from "./home";

export const subcategories = Object.fromEntries(
  categoryCatalog.map(({ id, subcategories }) => [id, subcategories]),
) as {
  [Category in (typeof categoryCatalog)[number] as Category["id"]]: Category["subcategories"];
};

export const courseCities = ["baku", "ganja", "sumgayit", "sheki"] as const;
export const courseFormats = ["inPerson", "liveOnline"] as const;
export const courseLevels = ["beginner", "intermediate", "advanced", "allLevels"] as const;
export const courseLanguages = ["az", "en", "tr", "ru"] as const;
export const instructorTypes = ["individual", "center"] as const;

type ListingMetadata = Readonly<{
  subcategory: SubcategoryId;
  languages: readonly (typeof courseLanguages)[number][];
  instructorType: (typeof instructorTypes)[number];
  publishedAt: string;
  startsAt: string;
}>;

export type ExploreListing = Course & ListingMetadata;

// Sample catalog and dates for the frontend preview. Homepage courses retain their original records.
const featuredMetadata: Record<(typeof featuredCourses)[number]["id"], ListingMetadata> = {
  fashion: { subcategory: "patternDrafting", languages: ["az"], instructorType: "individual", publishedAt: "2026-12-10", startsAt: "2027-01-30" },
  pottery: { subcategory: "wheelThrowing", languages: ["az", "ru"], instructorType: "individual", publishedAt: "2026-12-09", startsAt: "2027-01-16" },
  watercolor: { subcategory: "watercolor", languages: ["az", "en"], instructorType: "individual", publishedAt: "2026-12-08", startsAt: "2027-02-05" },
  accessories: { subcategory: "beading", languages: ["az"], instructorType: "individual", publishedAt: "2026-12-07", startsAt: "2027-01-23" },
};

const otherListings: readonly ExploreListing[] = [
  { id: "handBuiltTableware", slug: "hand-built-tableware", category: "ceramics", subcategory: "handBuilding", image: "/images/ceramics.webp", instructor: "Gil Emalatxanası", location: "baku", level: "intermediate", weeks: 5, priceAzn: 145, languages: ["az", "en"], instructorType: "center", publishedAt: "2026-12-06", startsAt: "2027-02-13" },
  { id: "botanicalIllustration", slug: "botanical-illustration", category: "painting", subcategory: "illustration", image: "/images/painting.webp", instructor: "Səbinə Abbaslı", location: "online", level: "advanced", weeks: 6, priceAzn: 160, languages: ["en"], instructorType: "individual", publishedAt: "2026-12-05", startsAt: "2027-02-19" },
  { id: "knittingFoundations", slug: "knitting-foundations", category: "fiber", subcategory: "knitting", image: "/images/fiber.webp", instructor: "İlmə Studiyası", location: "sheki", level: "beginner", weeks: 4, priceAzn: 65, languages: ["az", "tr"], instructorType: "center", publishedAt: "2026-12-04", startsAt: "2027-02-06" },
  { id: "paperBotanicals", slug: "paper-botanicals", category: "crafts", subcategory: "paperCraft", image: "/images/crafts.webp", instructor: "Lalə Məmmədli", location: "online", level: "allLevels", weeks: 2, priceAzn: 0, languages: ["az", "tr"], instructorType: "individual", publishedAt: "2026-12-03", startsAt: "2027-01-29" },
  { id: "garmentConstruction", slug: "garment-construction", category: "fashion", subcategory: "sewing", image: "/images/fashion.webp", instructor: "Parça Studiyası", location: "sumgayit", level: "intermediate", weeks: 8, priceAzn: 220, languages: ["az", "ru"], instructorType: "center", publishedAt: "2026-12-02", startsAt: "2027-03-06" },
  { id: "silverJewelry", slug: "silver-jewelry", category: "jewelry", subcategory: "metalwork", image: "/images/jewelry.webp", instructor: "Metal Emalatxanası", location: "baku", level: "advanced", weeks: 6, priceAzn: 260, languages: ["az", "en"], instructorType: "center", publishedAt: "2026-12-01", startsAt: "2027-03-13" },
  { id: "botanicalEmbroidery", slug: "botanical-embroidery", category: "fiber", subcategory: "embroidery", image: "/images/teaching-studio.webp", instructor: "Zəhra Əliyeva", location: "ganja", level: "allLevels", weeks: 4, priceAzn: 75, languages: ["az"], instructorType: "individual", publishedAt: "2026-11-30", startsAt: "2027-02-20" },
  { id: "blockPrintingBasics", slug: "block-printing-basics", category: "crafts", subcategory: "printmaking", image: "/images/workshop-printmaking.webp", instructor: "Naxış Studiyası", location: "sumgayit", level: "beginner", weeks: 3, priceAzn: 90, languages: ["az", "ru"], instructorType: "center", publishedAt: "2026-11-29", startsAt: "2027-01-17" },
];

export const exploreListings: readonly ExploreListing[] = [
  ...featuredCourses.map((course) => ({ ...course, ...featuredMetadata[course.id] })),
  ...otherListings,
];

export function getTrainingFormat(course: Course) {
  return course.location === "online" ? "liveOnline" : "inPerson";
}
