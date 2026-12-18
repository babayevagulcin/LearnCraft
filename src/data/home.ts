import type { HomeCategoryId as CategoryId } from "./categories";

export { homeCategories as categories } from "./categories";
export type { HomeCategoryId as CategoryId } from "./categories";

export type Course = Readonly<{
  id: "fashion" | "pottery" | "watercolor" | "accessories"
    | "handBuiltTableware" | "botanicalIllustration" | "knittingFoundations" | "paperBotanicals"
    | "garmentConstruction" | "silverJewelry" | "botanicalEmbroidery" | "blockPrintingBasics";
  slug: string;
  category: CategoryId;
  image: string;
  instructor: string;
  location: "baku" | "ganja" | "sumgayit" | "sheki" | "online";
  level: "beginner" | "intermediate" | "advanced" | "allLevels";
  weeks: number;
  priceAzn: number;
}>;

export const featuredCourses = [
  {
    id: "fashion",
    slug: "fashion-design-essentials",
    category: "fashion",
    image: "/images/course-fashion.webp",
    instructor: "Aylin Nəcəfli",
    location: "baku",
    level: "beginner",
    weeks: 6,
    priceAzn: 180,
  },
  {
    id: "pottery",
    slug: "introduction-to-pottery",
    category: "ceramics",
    image: "/images/course-pottery.webp",
    instructor: "Nərmin Səfərova",
    location: "baku",
    level: "beginner",
    weeks: 4,
    priceAzn: 120,
  },
  {
    id: "watercolor",
    slug: "watercolor-painting-techniques",
    category: "painting",
    image: "/images/course-watercolor.webp",
    instructor: "Leyla Rüstəmli",
    location: "online",
    level: "allLevels",
    weeks: 4,
    priceAzn: 85,
  },
  {
    id: "accessories",
    slug: "handmade-accessories",
    category: "jewelry",
    image: "/images/course-accessories.webp",
    instructor: "Dəniz Vəliyeva",
    location: "ganja",
    level: "allLevels",
    weeks: 3,
    priceAzn: 0,
  },
] as const satisfies readonly Course[];

export const heroImage = "/images/studio.webp";
export const heroSlides = [
  { image: heroImage, description: "image" },
  { image: "/images/painting.webp", description: "paintingImage" },
  { image: "/images/fiber.webp", description: "fiberImage" },
] as const;
export const heroDetailImage = "/images/ceramics.webp";
export const teachingImage = "/images/teaching-studio.webp";

export type Workshop = Readonly<{
  id: "ceramicPainting" | "blockPrinting";
  category: CategoryId;
  slug: string;
  image: string;
  date: string;
  location: "baku" | "ganja";
  hours: number;
  priceAzn: number;
}>;

export const upcomingWorkshops: readonly Workshop[] = [
  {
    id: "ceramicPainting",
    category: "ceramics",
    slug: "ceramic-painting",
    image: "/images/workshop-ceramic.webp",
    date: "2027-01-23",
    location: "baku",
    hours: 3,
    priceAzn: 45,
  },
  {
    id: "blockPrinting",
    category: "crafts",
    slug: "botanical-block-printing",
    image: "/images/workshop-printmaking.webp",
    date: "2027-02-06",
    location: "ganja",
    hours: 4,
    priceAzn: 55,
  },
];

export type Instructor = Readonly<{
  id: "pottery" | "watercolor";
  slug: string;
  name: string;
  specialty: CategoryId;
  portrait: string;
}>;

export const instructors: readonly Instructor[] = [
  {
    id: "pottery",
    slug: "narmin-safarova",
    name: "Nərmin Səfərova",
    specialty: "ceramics",
    portrait: "/images/instructor-pottery.webp",
  },
  {
    id: "watercolor",
    slug: "leyla-rustamli",
    name: "Leyla Rüstəmli",
    specialty: "painting",
    portrait: "/images/instructor-watercolor.webp",
  },
];
