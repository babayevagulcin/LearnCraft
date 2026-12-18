import { ArrowUpRight, Clock3, MapPin, Video } from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { FavoriteButton } from "@/components/home/favorite-button";
import { routes } from "@/config/routes";
import { workshopOrganizer, type WorkshopListing } from "@/data/workshop-events";
import { Link } from "@/i18n/navigation";
import { workshopTimeZone } from "@/lib/workshop-calendar";
import type { WorkshopView } from "@/lib/supabase/catalog-runtime";
import { workshopLabels } from "./workshop-event-labels";

export function WorkshopEventCard({ event, featured = false }: { event: WorkshopListing | WorkshopView; featured?: boolean }) {
  const t = useTranslations("WorkshopEvents");
  const existing = useTranslations("Workshops");
  const courses = useTranslations("Courses");
  const categories = useTranslations("CategoryDirectory.categories");
  const { dateTime } = useFormatter();
  const live = "title" in event;
  const { title, description } = live ? { title: event.title, description: event.summary } : workshopLabels(event.id, existing, t);
  const online = live ? event.online : event.place.format === "liveOnline";
  const PlaceIcon = online ? Video : MapPin;
  const date = { timeZone: workshopTimeZone };
  const link = `${routes.workshops}/${event.slug}`;

  return (
    <article className="event-card" data-featured={featured || undefined} data-event-state={event.state} data-event-slug={event.slug}>
      <div className="event-card-media">
        <Image src={event.image} unoptimized={event.image.startsWith("http")} alt="" fill preload={featured} sizes={featured ? "(min-width: 960px) 52vw, 94vw" : "(min-width: 1100px) 31vw, (min-width: 660px) 46vw, 94vw"} />
        <time dateTime={event.startsAt.toISOString()} className="event-card-date" aria-label={dateTime(event.startsAt, { ...date, dateStyle: "full" })}>
          <strong aria-hidden="true">{dateTime(event.startsAt, { ...date, day: "numeric" })}</strong>
          <span aria-hidden="true">{dateTime(event.startsAt, { ...date, month: "short" })}</span>
        </time>
        <FavoriteButton title={title} listingId={live ? event.id : undefined} />
      </div>
      <div className="event-card-copy">
        <p className="event-card-category">{live ? event.categoryName : categories(`${event.category}.name`)}</p>
        {featured ? <h2><Link href={link} className="event-card-title">{title}</Link></h2> : <h3><Link href={link} className="event-card-title">{title}</Link></h3>}
        <p className="event-card-organizer">{live ? event.organizerName : workshopOrganizer(event)}</p>
        {featured && <p className="event-card-description">{description}</p>}
        <ul className="event-card-meta">
          <li><Clock3 size={16} aria-hidden="true" /><span><time dateTime={event.startsAt.toISOString()}>{dateTime(event.startsAt, { ...date, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })}</time> · {t("durationMinutes", { count: event.durationMinutes })}</span></li>
          <li><PlaceIcon size={16} aria-hidden="true" /><span>{live ? (event.online ? courses("online") : event.locationName) : event.place.format === "liveOnline" ? courses("online") : `${courses(event.place.city)} · ${event.place.venue}`}</span></li>
        </ul>
        <div className="event-card-bottom">
          <div>
            <p className="event-card-price">{event.priceAzn ? courses("price", { amount: event.priceAzn }) : courses("free")}</p>
            <p className="event-card-status">{event.state === "available" && event.places !== undefined ? t("samplePlaces", { count: event.places }) : t(`state.${event.state}`)}</p>
          </div>
          <span className="category-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
        </div>
      </div>
    </article>
  );
}
