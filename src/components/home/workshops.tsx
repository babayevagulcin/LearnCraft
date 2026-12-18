import { ArrowUpRight, Clock3, MapPin } from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { upcomingWorkshops, type Workshop } from "@/data/home";
import { Link } from "@/i18n/navigation";
import { StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { SectionHeading } from "./section-heading";
import { WorkshopEventCard } from "@/components/workshops/workshop-event-card";
import type { WorkshopView } from "@/lib/supabase/catalog-runtime";
import type { WorkshopListing } from "@/data/workshop-events";

type WorkshopCardProps =
  | { workshop: Workshop | WorkshopView; href?: string }
  | { event: WorkshopListing | WorkshopView; featured?: boolean };

export function WorkshopCard(props: WorkshopCardProps) {
  if ("event" in props) return <WorkshopEventCard {...props} />;
  return <CompactWorkshopCard {...props} />;
}

function CompactWorkshopCard({ workshop, href }: { workshop: Workshop | WorkshopView; href?: string }) {
  const t = useTranslations("Workshops");
  const course = useTranslations("Courses");
  const { dateTime } = useFormatter();
  const live = "title" in workshop;
  const date = new Date(`${workshop.date}T12:00:00Z`);

  return (
    <article className="workshop-card">
      <div className="workshop-photo card-photo">
        <Image
          src={workshop.image}
          unoptimized={workshop.image.startsWith("http")}
          alt=""
          fill
          sizes="(min-width: 1440px) 613px, (min-width: 641px) 48vw, 94vw"
        />
      </div>
      <div className="workshop-body">
        <time
          className="workshop-date"
          dateTime={workshop.date}
          aria-label={dateTime(date, { dateStyle: "long", timeZone: "UTC" })}
        >
          <strong aria-hidden="true">{dateTime(date, { day: "2-digit", timeZone: "UTC" })}</strong>
          <span aria-hidden="true">
            {dateTime(date, { month: "short", year: "numeric", timeZone: "UTC" })}
          </span>
        </time>
        <h3>
          <Link className="workshop-link" href={href ?? (live ? `${routes.workshops}/${workshop.slug}` : { pathname: routes.workshops, query: { workshop: workshop.slug } })}>
            {live ? workshop.title : t(workshop.id)}
          </Link>
        </h3>
        <p>{live ? workshop.summary : t(`${workshop.id}Description`)}</p>
        <ul className="workshop-meta">
          <li><MapPin size={16} aria-hidden="true" />{live ? (workshop.online ? course("online") : workshop.locationName) : course(workshop.location)}</li>
          <li><Clock3 size={16} aria-hidden="true" />{t("duration", { hours: live ? workshop.durationMinutes / 60 : workshop.hours })}</li>
          <li className="workshop-price">{course("price", { amount: workshop.priceAzn })}</li>
        </ul>
        <span className="category-arrow workshop-arrow" aria-hidden="true"><ArrowUpRight size={19} /></span>
      </div>
    </article>
  );
}

export function Workshops({ items = upcomingWorkshops }: { items?: readonly (Workshop | WorkshopView)[] }) {
  const t = useTranslations("Workshops");

  return (
    <section className="workshops-section site-container" aria-labelledby="workshops-title">
      <SectionHeading
        id="workshops-title"
        title={t("title")}
        description={t("description")}
        href={routes.workshops}
        linkLabel={t("viewAll")}
      />
      <StaggerContainer className="workshop-list">
        {items.map((workshop) => (
          <StaggerItem key={workshop.id}>
            <WorkshopCard workshop={workshop} />
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
