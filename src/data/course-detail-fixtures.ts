import type { Course, Instructor } from "./home";

type DetailFixture = Readonly<{
  secondaryImage: string;
  sessionTime: string;
  minutes: number;
  venue?: string;
  instructorId?: Instructor["id"];
  profileSlug?: string;
  capacity?: number;
}>;

// Sample logistics for the catalog preview. No private addresses or meeting URLs.
export const courseDetailFixtures = {
  fashion: { secondaryImage: "/images/fashion.webp", sessionTime: "11:00", minutes: 120, venue: "Parça Studiyası", profileSlug: "aylin-nacafli", capacity: 10 },
  pottery: { secondaryImage: "/images/studio.webp", sessionTime: "11:00", minutes: 120, venue: "Gil Emalatxanası", instructorId: "pottery", capacity: 8 },
  watercolor: { secondaryImage: "/images/painting.webp", sessionTime: "18:30", minutes: 90, instructorId: "watercolor" },
  accessories: { secondaryImage: "/images/jewelry.webp", sessionTime: "14:00", minutes: 90, venue: "Əl işi studiyası", profileSlug: "daniz-valiyeva", capacity: 8 },
  handBuiltTableware: { secondaryImage: "/images/workshop-ceramic.webp", sessionTime: "15:00", minutes: 150, venue: "Gil Emalatxanası", profileSlug: "gil-emalatxanasi", capacity: 8 },
  botanicalIllustration: { secondaryImage: "/images/course-watercolor.webp", sessionTime: "19:00", minutes: 90, profileSlug: "sabina-abbasli" },
  knittingFoundations: { secondaryImage: "/images/teaching-studio.webp", sessionTime: "11:30", minutes: 100, venue: "İlmə Studiyası", profileSlug: "ilma-studiyasi" },
  paperBotanicals: { secondaryImage: "/images/categories/floristry.webp", sessionTime: "18:00", minutes: 75, profileSlug: "lala-mammadli" },
  garmentConstruction: { secondaryImage: "/images/course-fashion.webp", sessionTime: "12:00", minutes: 150, venue: "Parça Studiyası", profileSlug: "parca-studiyasi", capacity: 10 },
  silverJewelry: { secondaryImage: "/images/course-accessories.webp", sessionTime: "14:00", minutes: 150, venue: "Metal Emalatxanası", profileSlug: "metal-emalatxanasi", capacity: 6 },
  botanicalEmbroidery: { secondaryImage: "/images/fiber.webp", sessionTime: "11:00", minutes: 120, venue: "İlmə Studiyası", profileSlug: "zahra-aliyeva" },
  blockPrintingBasics: { secondaryImage: "/images/crafts.webp", sessionTime: "13:00", minutes: 120, venue: "Naxış Studiyası", profileSlug: "naxis-studiyasi" },
} as const satisfies Record<Course["id"], DetailFixture>;

type SampleApplication = { courseId: Course["id"]; id: string; status: "accepted" | "pending" };
export const sampleCourseApplications: readonly SampleApplication[] = [
  { courseId: "pottery", id: "course-demo-01", status: "accepted" },
  { courseId: "pottery", id: "course-demo-02", status: "accepted" },
  { courseId: "pottery", id: "course-demo-03", status: "pending" },
  { courseId: "fashion", id: "course-demo-04", status: "accepted" },
];
