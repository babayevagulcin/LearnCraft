import { instructors } from "./home";
import { workshopApplicationFixtures, workshopCenters, workshopEventFixtures, type WorkshopEvent } from "./workshop-fixtures";
import { workshopStart } from "@/lib/workshop-calendar";

export type WorkshopEventState = "available" | "fullyBooked" | "scheduled" | "inProgress" | "completed";

export type WorkshopListing = WorkshopEvent & Readonly<{
  startsAt: Date;
  endsAt: Date;
  places?: number;
  state: WorkshopEventState;
}>;

export function workshopOrganizer(event: WorkshopEvent) {
  const organizer = event.organizer;
  return organizer.kind === "center"
    ? workshopCenters[organizer.id].name
    : instructors.find(({ id }) => id === organizer.id)?.name ?? "";
}

// Fixture-backed read boundary. A later adapter can supply events and accepted applications.
export function getWorkshopListings(now: Date): WorkshopListing[] {
  const accepted = new Map<WorkshopEvent["id"], number>();
  for (const application of workshopApplicationFixtures) {
    if (application.status === "accepted") accepted.set(application.workshopId, (accepted.get(application.workshopId) ?? 0) + 1);
  }
  return workshopEventFixtures.map((event) => {
    const startsAt = workshopStart(event.date, event.localStart);
    const endsAt = new Date(startsAt.getTime() + event.durationMinutes * 60_000);
    const places = event.capacity === undefined ? undefined : Math.max(0, event.capacity - (accepted.get(event.id) ?? 0));
    let state: WorkshopEventState = "scheduled";
    if (places !== undefined) state = places === 0 ? "fullyBooked" : "available";
    if (startsAt < now) state = endsAt <= now ? "completed" : "inProgress";
    return { ...event, startsAt, endsAt, places, state };
  });
}
