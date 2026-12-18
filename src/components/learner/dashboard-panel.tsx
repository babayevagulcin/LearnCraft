import { getFormatter, getTranslations } from "next-intl/server";
import { FavoriteButton } from "@/components/home/favorite-button";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import type { authAccount } from "@/lib/auth/session";
import { learnerContact } from "@/lib/learner/records";
import type { AuthLocale } from "@/lib/auth/paths";
import { ProfileForm, LearnerRowAction } from "./learner-forms";

export const dashboardTabs = ["profile", "favorites", "applications", "notifications"] as const;
export type DashboardTab = (typeof dashboardTabs)[number];
const size = 12;
const listingFields = "listings(kind, slug, listing_translations(locale, title))" as const;
type Listing = { kind: "course" | "workshop"; slug: string; listing_translations: { locale: string; title: string }[] };
type Account = NonNullable<Awaited<ReturnType<typeof authAccount>>>;

function ListingName({ listing, locale, fallback }: { listing: Listing | null; locale: AuthLocale; fallback: string }) {
  const title = listing?.listing_translations.find((item) => item.locale === locale)?.title
    ?? listing?.listing_translations.find((item) => item.locale === "az")?.title;
  if (!listing || !title) return <strong>{fallback}</strong>;
  return <Link className="auth-link" href={`${listing.kind === "course" ? routes.courses : routes.workshops}/${listing.slug}`}>{title}</Link>;
}

export async function DashboardPanel({ tab, account, locale, page }: { tab: DashboardTab; account: Account; locale: AuthLocale; page: number }) {
  const t = await getTranslations({ locale, namespace: "Learner" });
  const format = await getFormatter({ locale });
  const { client, user } = account;
  const start = (page - 1) * size;
  const date = (value: string) => <time dateTime={value}>{format.dateTime(new Date(value), { dateStyle: "medium", timeZone: "Asia/Baku" })}</time>;
  const fallback = t("listingUnavailable");
  const fail = <p className="auth-notice auth-error" role="alert">{t("loadFailed")}</p>;
  const empty = <p className="auth-description">{t(`empty.${tab}`)}</p>;
  function pages(total: number) {
    if (page === 1 && total <= size) return null;
    return <nav className="learner-pagination" aria-label={t("pagination")}>
      {page > 1 ? <Link className="auth-link" href={{ pathname: routes.account, query: { tab, page: page - 1 } }}>{t("previous")}</Link> : null}
      {start + size < total ? <Link className="auth-link" href={{ pathname: routes.account, query: { tab, page: page + 1 } }}>{t("next")}</Link> : null}
    </nav>;
  }

  if (tab === "profile") {
    const contact = await learnerContact(client, user).catch(() => null);
    return contact ? <ProfileForm contact={contact} /> : fail;
  }
  if (tab === "favorites") {
    const result = await client.from("favorites").select(`listing_id, created_at, ${listingFields}`, { count: "exact" })
      .eq("profile_id", user.id).order("created_at", { ascending: false }).order("listing_id").range(start, start + size - 1);
    if (result.error) return fail;
    return <>
      {result.data.length ? <ul className="learner-items">{result.data.map((record) => (
        <li key={record.listing_id} className="learner-item">
          <div><ListingName listing={record.listings} locale={locale} fallback={fallback} /><p>{date(record.created_at)}</p></div>
          <FavoriteButton initiallySaved listingId={record.listing_id} title={record.listings?.listing_translations.find((item) => item.locale === locale)?.title
            ?? record.listings?.listing_translations.find((item) => item.locale === "az")?.title ?? fallback} />
        </li>
      ))}</ul> : empty}
      {pages(result.count ?? 0)}
    </>;
  }
  if (tab === "applications") {
    const result = await client.from("applications").select(`id, status, created_at, ${listingFields}`, { count: "exact" })
      .eq("applicant_id", user.id).order("created_at", { ascending: false }).order("id").range(start, start + size - 1);
    if (result.error) return fail;
    return <>
      {result.data.length ? <ul className="learner-items">{result.data.map((record) => (
        <li key={record.id} className="learner-item">
          <div>
            <ListingName listing={record.listings} locale={locale} fallback={fallback} />
            <p>{date(record.created_at)} · <span className="learner-state">{t(`status.${record.status}`)}</span></p>
          </div>
          {record.status === "pending" && <LearnerRowAction id={record.id} kind="withdraw" />}
        </li>
      ))}</ul> : empty}
      {pages(result.count ?? 0)}
    </>;
  }
  const result = await client.from("notifications").select(`id, kind, read_at, created_at, ${listingFields}`, { count: "exact" })
    .eq("recipient_id", user.id).order("created_at", { ascending: false }).order("id").range(start, start + size - 1);
  if (result.error) return fail;
  return <>
    {result.data.length ? <ul className="learner-items">{result.data.map((record) => {
      const kind = record.kind === "application_status" || record.kind === "listing_review" || record.kind === "application_received"
        ? record.kind : "instructor_review";
      return <li key={record.id} className="learner-item">
        <div>
          <p><strong>{t(`notice.${kind}`)}</strong></p>
          {record.listings && <ListingName listing={record.listings} locale={locale} fallback={fallback} />}
          <p>{date(record.created_at)} · {t(record.read_at ? "read" : "unread")}</p>
        </div>
        {!record.read_at && <LearnerRowAction id={record.id} kind="markRead" />}
      </li>;
    })}</ul> : empty}
    {pages(result.count ?? 0)}
  </>;
}
