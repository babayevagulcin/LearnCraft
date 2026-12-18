import { listingMetadata, renderListingPage, type ListingPageProps } from "@/components/courses/listing-detail-page";

export function generateMetadata(props: ListingPageProps) {
  return listingMetadata(props, "course");
}

export default function CourseDetailsPage(props: ListingPageProps) {
  return renderListingPage(props, "course");
}
