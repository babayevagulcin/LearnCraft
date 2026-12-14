import { categoryCatalog } from "./categories";
import { courseDetailFixtures, sampleCourseApplications } from "./course-detail-fixtures";
import { exploreListings } from "./explore";
import { instructors } from "./home";

// Catalog read boundary. A future provider can replace the fixture lookups without changing the page.
export function getCourseDetails(slug: string) {
  const course = exploreListings.find((record) => record.slug === slug);
  if (!course) return undefined;
  const category = categoryCatalog.find((record) => record.id === course.category);
  if (!category) return undefined;

  const details: (typeof courseDetailFixtures)[keyof typeof courseDetailFixtures] = courseDetailFixtures[course.id];
  const instructor = "instructorId" in details ? instructors.find(({ id }) => id === details.instructorId) : undefined;
  const accepted = sampleCourseApplications.filter(({ courseId, status }) => courseId === course.id && status === "accepted").length;
  const capacity = "capacity" in details ? details.capacity : undefined;
  const related = exploreListings.filter((listing) => listing.category === course.category && listing.slug !== slug).slice(0, 3);

  return {
    course,
    category,
    instructor,
    profileSlug: instructor?.slug ?? ("profileSlug" in details ? details.profileSlug : undefined),
    venue: "venue" in details ? details.venue : undefined,
    sessionTime: details.sessionTime,
    minutes: details.minutes,
    secondaryImage: details.secondaryImage,
    places: capacity === undefined ? undefined : Math.max(0, capacity - accepted),
    related,
  };
}
