import { listingMetadata, renderListingPage, type ListingPageProps } from "@/components/courses/listing-detail-page";

export function generateMetadata(props: ListingPageProps) {
  return listingMetadata(props, "workshop");
}

export default function WorkshopDetailsPage(props: ListingPageProps) {
  return renderListingPage(props, "workshop");
}
