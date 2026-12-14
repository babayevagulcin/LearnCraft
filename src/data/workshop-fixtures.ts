import type { CategoryId, SubcategoryId } from "./categories";
import type { courseCities, courseLevels } from "./explore";
import { upcomingWorkshops, type Course, type Instructor, type Workshop } from "./home";

export const workshopCenters = {
  textileStudio: { name: "İlmə Studiyası" },
  paperStudio: { name: "Kağız Studiyası" },
  jewelryStudio: { name: "Metal Emalatxanası" },
  woodStudio: { name: "Ağac Studiyası" },
  flowerStudio: { name: "Çiçək Studiyası" },
} as const;

type Organizer = { kind: "instructor"; id: Instructor["id"] } | { kind: "center"; id: keyof typeof workshopCenters };
type Place = { format: "liveOnline" } | { format: "inPerson"; city: (typeof courseCities)[number]; venue: string };
type WorkshopId = Workshop["id"] | "inkSketchbook" | "threadAndTexture" | "beadStudio" | "paperOrnaments" | "woodenSpoon" | "winterFlorals" | "watercolorEvening" | "paperArchive";

export type WorkshopEvent = Pick<Course, "slug" | "image" | "priceAzn"> & Readonly<{
  id: WorkshopId;
  category: CategoryId;
  subcategory: SubcategoryId;
  organizer: Organizer;
  date: string;
  localStart: string;
  durationMinutes: number;
  place: Place;
  level: (typeof courseLevels)[number];
  capacity?: number;
}>;

type EventDetails = Pick<WorkshopEvent, "subcategory" | "organizer" | "localStart" | "level" | "capacity"> & { venue: string };
const homeWorkshopDetails: Record<Workshop["id"], EventDetails> = {
  ceramicPainting: {
    subcategory: "handBuilding", organizer: { kind: "instructor", id: "pottery" },
    localStart: "14:00", level: "beginner", capacity: 8, venue: "Gil Emalatxanası",
  },
  blockPrinting: {
    subcategory: "printmaking", organizer: { kind: "center", id: "textileStudio" },
    localStart: "11:00", level: "allLevels", capacity: 10, venue: "İlmə Studiyası",
  },
};

const homeEvents: WorkshopEvent[] = upcomingWorkshops.map((item) => {
  const { venue, ...details } = homeWorkshopDetails[item.id];
  return {
    id: item.id, slug: item.slug, image: item.image, priceAzn: item.priceAzn, category: item.category,
    date: item.date, durationMinutes: item.hours * 60, place: { format: "inPerson", city: item.location, venue }, ...details,
  };
});

// Fixed sample dates and inventory for the frontend preview. Nothing here represents live booking data.
const additionalEvents: readonly WorkshopEvent[] = [
  {
    id: "inkSketchbook", slug: "ink-sketchbook", category: "painting", subcategory: "illustration",
    image: "/images/categories/calligraphy.webp", date: "2026-12-14", localStart: "20:30", durationMinutes: 75,
    organizer: { kind: "instructor", id: "watercolor" }, place: { format: "liveOnline" },
    priceAzn: 0, level: "beginner", capacity: 6,
  },
  {
    id: "threadAndTexture", slug: "thread-and-texture", category: "fiber", subcategory: "embroidery",
    image: "/images/teaching-studio.webp", date: "2026-12-16", localStart: "17:30", durationMinutes: 120,
    organizer: { kind: "center", id: "textileStudio" }, place: { format: "inPerson", city: "baku", venue: "İlmə Studiyası" },
    priceAzn: 32, level: "beginner", capacity: 6,
  },
  {
    id: "beadStudio", slug: "bead-studio", category: "jewelry", subcategory: "beading",
    image: "/images/course-accessories.webp", date: "2026-12-19", localStart: "11:00", durationMinutes: 150,
    organizer: { kind: "center", id: "jewelryStudio" }, place: { format: "inPerson", city: "baku", venue: "Metal Emalatxanası" },
    priceAzn: 48, level: "intermediate", capacity: 4,
  },
  {
    id: "paperOrnaments", slug: "paper-ornaments", category: "crafts", subcategory: "paperCraft",
    image: "/images/crafts.webp", date: "2026-12-20", localStart: "15:00", durationMinutes: 90,
    organizer: { kind: "center", id: "paperStudio" }, place: { format: "liveOnline" },
    priceAzn: 0, level: "allLevels",
  },
  {
    id: "woodenSpoon", slug: "wooden-spoon-carving", category: "woodcraft", subcategory: "carving",
    image: "/images/categories/woodcraft.webp", date: "2026-12-22", localStart: "13:00", durationMinutes: 180,
    organizer: { kind: "center", id: "woodStudio" }, place: { format: "inPerson", city: "sheki", venue: "Ağac Studiyası" },
    priceAzn: 65, level: "intermediate", capacity: 8,
  },
  {
    id: "winterFlorals", slug: "winter-florals", category: "floristry", subcategory: "flowerArranging",
    image: "/images/categories/floristry.webp", date: "2026-12-27", localStart: "12:30", durationMinutes: 120,
    organizer: { kind: "center", id: "flowerStudio" }, place: { format: "inPerson", city: "sumgayit", venue: "Çiçək Studiyası" },
    priceAzn: 52, level: "allLevels", capacity: 8,
  },
  {
    id: "watercolorEvening", slug: "watercolor-evening", category: "painting", subcategory: "watercolor",
    image: "/images/course-watercolor.webp", date: "2027-01-09", localStart: "18:00", durationMinutes: 110,
    organizer: { kind: "instructor", id: "watercolor" }, place: { format: "liveOnline" },
    priceAzn: 25, level: "advanced", capacity: 8,
  },
  {
    id: "paperArchive", slug: "paper-folds", category: "crafts", subcategory: "paperCraft",
    image: "/images/crafts.webp", date: "2026-12-12", localStart: "12:00", durationMinutes: 90,
    organizer: { kind: "center", id: "paperStudio" }, place: { format: "inPerson", city: "ganja", venue: "Kağız Studiyası" },
    priceAzn: 18, level: "beginner", capacity: 6,
  },
];

export const workshopEventFixtures: readonly WorkshopEvent[] = [...homeEvents, ...additionalEvents];

type ApplicationFixture = Readonly<{ id: string; workshopId: WorkshopId; status: "accepted" | "pending" | "declined" }>;
export const workshopApplicationFixtures: readonly ApplicationFixture[] = [
  { id: "demo-01", workshopId: "beadStudio", status: "accepted" },
  { id: "demo-02", workshopId: "beadStudio", status: "accepted" },
  { id: "demo-03", workshopId: "beadStudio", status: "accepted" },
  { id: "demo-04", workshopId: "beadStudio", status: "accepted" },
  { id: "demo-05", workshopId: "beadStudio", status: "pending" },
  { id: "demo-06", workshopId: "ceramicPainting", status: "accepted" },
  { id: "demo-07", workshopId: "ceramicPainting", status: "accepted" },
  { id: "demo-08", workshopId: "ceramicPainting", status: "pending" },
  { id: "demo-09", workshopId: "threadAndTexture", status: "accepted" },
  { id: "demo-10", workshopId: "threadAndTexture", status: "declined" },
  { id: "demo-11", workshopId: "woodenSpoon", status: "accepted" },
];
