import { getFormatter, getTranslations } from "next-intl/server";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import type { AuthLocale } from "@/lib/auth/paths";
import { changeListingStatus, decideLearnerApplication, saveInstructorProfile } from "@/lib/instructor/actions";
import { instructorReference, ownedListing, type InstructorSession, type instructorTabs } from "@/lib/instructor/data";
import { listingIdentifier } from "@/lib/learner/records";
import { LearnerRowAction } from "@/components/learner/learner-forms";
import { InstructorForm } from "./forms";
import { ListingEditor, ListingPhotos } from "./listing-editor";

type Tab = (typeof instructorTabs)[number];
const size = 12;
const href = (tab: Tab, add: Record<string, string | number> = {}) => ({ pathname: routes.instructorAccount, query: { tab, ...add } });
type Copy = { locale: string; title: string };
function choose<T extends Copy>(copy: T[], locale: AuthLocale) {
  return copy.find((row) => row.locale === locale) ?? copy.find((row) => row.locale === "az");
}

export async function InstructorPanel({ session, locale, tab, listing, preview, page }: {
  session: InstructorSession; locale: AuthLocale; tab: Tab; listing?: string; preview: boolean; page: number;
}) {
  const [t, learner, formatter] = await Promise.all([getTranslations("Instructor"), getTranslations("Learner"), getFormatter()]);
  const { client, profile, user } = session;
  const start = (page - 1) * size;
  const error = <p role="alert" className="auth-notice">{t("result.failed")}</p>;
  const empty = <p className="auth-description">{t(`empty.${tab}`)}</p>;
  const date = (value: string) => formatter.dateTime(new Date(value), { dateStyle: "medium", timeZone: "Asia/Baku" });
  const paging = (count: number) => (page > 1 || start + size < count) && <nav className="learner-pagination" aria-label={learner("pagination")}>
    {page > 1 && <Link className="auth-link" href={href(tab, { page: page - 1 })}>{learner("previous")}</Link>}
    {start + size < count && <Link className="auth-link" href={href(tab, { page: page + 1 })}>{learner("next")}</Link>}
  </nav>;

  if (tab === "overview") {
    const listings = () => client.from("listings").select("id", { head: true, count: "exact" }).eq("instructor_id", profile.id);
    const applications = () => client.from("applications").select("id,listings!inner(instructor_id)", { head: true, count: "exact" }).eq("listings.instructor_id", profile.id);
    const counts = await Promise.all([listings().eq("status", "published"), listings().eq("status", "in_review"),
      applications().eq("status", "pending"), applications().eq("status", "accepted")]);
    if (counts.some((item) => item.error)) return error;
    return <dl className="instructor-stats">{(["published", "in_review", "pending", "accepted"] as const).map((key, index) =>
      <div key={key}><dt>{t(`counts.${key}`)}</dt><dd>{formatter.number(counts[index].count ?? 0)}</dd></div>)}</dl>;
  }

  if (tab === "profile") {
    const reference = await instructorReference(session).catch(() => null);
    if (!reference) return error;
    const text = (option: { name_az: string; name_en: string | null }) => locale === "en" ? option.name_en || option.name_az : option.name_az;
    return <>
      <Link className="auth-link" href={`${routes.instructors}/${profile.slug}`}>{t("publicProfile")}</Link>
      <InstructorForm action={saveInstructorProfile} label={t("saveProfile")}>
        <label>{t("fields.name")}<input name="name" required maxLength={120} defaultValue={profile.name} /></label>
        <label>{t("azRequired")}<textarea name="bio_az" rows={4} required maxLength={5000} defaultValue={profile.bio_az} /></label>
        <label>{t("enOptional")}<textarea name="bio_en" rows={4} maxLength={5000} defaultValue={profile.bio_en ?? ""} /></label>
        <label>{t("fields.city")}<select name="city" defaultValue={profile.city_slug ?? ""}><option value="">{t("optional")}</option>
          {reference.cities.map((option) => <option key={option.slug} value={option.slug}>{text(option)}</option>)}</select></label>
        <label>{t("fields.category")}<select name="category" defaultValue={profile.category_id ?? ""}><option value="">{t("optional")}</option>
          {reference.categories.map((option) => <option key={option.id} value={option.id}>{text(option)}</option>)}</select></label>
      </InstructorForm>
    </>;
  }

  if (tab === "listings") {
    if (listing === "new") return <><Link className="auth-link" href={href(tab)}>{t("backToListings")}</Link><ListingEditor listing={null} session={session} locale={locale} /></>;
    if (listing) {
      if (!listingIdentifier(listing)) return error;
      const record = await ownedListing(session, listing).catch(() => null);
      if (!record) return error;
      const copy = choose(record.listing_translations, locale);
      return <>
        <div className="instructor-actions">
          <Link className="auth-link" href={href(tab)}>{t("backToListings")}</Link>
          <Link className="auth-link" href={href(tab, { listing, preview: preview ? "0" : "1" })}>{t(preview && record.status === "draft" ? "edit" : "preview")}</Link>
        </div>
        <div className="auth-notice"><strong>{t(`status.${record.status}`)}</strong>
          {record.moderation_feedback && <p>{record.moderation_feedback}</p>}</div>
        {record.status === "draft" && !preview ? <ListingEditor listing={record} session={session} locale={locale} /> : <article className="instructor-preview">
          <h3>{copy?.title ?? t("untitled")}</h3><p>{copy?.summary}</p><p>{copy?.description}</p>
          <p>{t(record.kind)} · {formatter.number(record.price_azn, { style: "currency", currency: "AZN" })}</p>
          {record.capacity !== null && <p>{t("fields.capacity")} · {formatter.number(record.capacity)}</p>}
          {record.listing_schedules.length > 0 && <ul>{record.listing_schedules.slice().sort((a, b) => a.starts_at.localeCompare(b.starts_at)).map((row) =>
            <li key={row.id}>{formatter.dateTime(new Date(row.starts_at), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Baku" })}</li>)}</ul>}
          <ListingPhotos listing={record} session={session} />
        </article>}
        {record.status !== "archived" && <div className="instructor-actions">
          {record.status === "draft"
            ? <InstructorForm compact action={changeListingStatus.bind(null, record.id, "in_review")} label={t("submitReview")} />
            : <InstructorForm compact action={changeListingStatus.bind(null, record.id, "draft")} label={t("reopen")} />}
          <InstructorForm compact action={changeListingStatus.bind(null, record.id, "archived")} label={t("archive")} />
        </div>}
        {record.status !== "archived" && record.status !== "draft" && <p className="auth-hint">{t("revisionHint")}</p>}
      </>;
    }
    const result = await client.from("listings").select("id,kind,status,listing_translations(locale,title)", { count: "exact" })
      .eq("instructor_id", profile.id).order("created_at", { ascending: false }).order("id").range(start, start + size - 1);
    if (result.error) return error;
    return <>
      <Link className="button button-primary" href={href(tab, { listing: "new" })}>{t("create")}</Link>
      {result.data.length ? <ul className="learner-items">{result.data.map((record) => <li className="learner-item" key={record.id}>
        <div><Link className="auth-link" href={href(tab, { listing: record.id })}>{choose(record.listing_translations, locale)?.title ?? t("untitled")}</Link>
          <p>{t(record.kind)} · <strong>{t(`status.${record.status}`)}</strong></p></div>
        <Link className="auth-link" href={href(tab, { listing: record.id, preview: "1" })}>{t("preview")}</Link>
      </li>)}</ul> : empty}{paging(result.count ?? 0)}
    </>;
  }

  if (tab === "applications") {
    const result = await client.from("applications").select("id,listing_id,applicant_id,message,status,consent_to_share,created_at,listings!inner(instructor_id,listing_translations(locale,title))", { count: "exact" })
      .eq("listings.instructor_id", profile.id).order("created_at", { ascending: false }).order("id").range(start, start + size - 1);
    if (result.error) return error;
    const accepted = result.data.filter((row) => row.status === "accepted" && row.consent_to_share);
    const contacts = accepted.length ? await client.from("profile_contacts").select("profile_id,email,phone")
      .in("profile_id", [...new Set(accepted.map((row) => row.applicant_id))]) : null;
    if (contacts?.error) return error;
    return <>{result.data.length ? <ul className="learner-items">{result.data.map((row) => {
      const contact = row.status === "accepted" && row.consent_to_share ? contacts?.data?.find((item) => item.profile_id === row.applicant_id) : null;
      return <li className="learner-item" key={row.id}>
        <div><strong>{choose(row.listings.listing_translations, locale)?.title ?? t("untitled")}</strong>
          <p>{date(row.created_at)} · {learner(`status.${row.status}`)}</p>
          {row.message && <p className="instructor-message">{row.message}</p>}
          {contact ? <address>{[contact.email, contact.phone].filter(Boolean).join(" · ")}</address> : <p>{t("privateContact")}</p>}
        </div>
        {row.status === "pending" && <div className="instructor-actions">
          <InstructorForm compact action={decideLearnerApplication.bind(null, row.listing_id, row.id, "accepted")} label={t("accept")} />
          <InstructorForm compact action={decideLearnerApplication.bind(null, row.listing_id, row.id, "rejected")} label={t("reject")} />
        </div>}
      </li>;
    })}</ul> : empty}{paging(result.count ?? 0)}</>;
  }

  const notifications = await client.from("notifications").select("id,listing_id,kind,read_at,created_at", { count: "exact" })
    .eq("recipient_id", user.id).in("kind", ["listing_review", "instructor_review", "application_received"])
    .order("created_at", { ascending: false }).order("id").range(start, start + size - 1);
  if (notifications.error) return error;
  return <>{notifications.data.length ? <ul className="learner-items">{notifications.data.map((notice) => <li key={notice.id} className="learner-item">
    <div><strong>{t(notice.kind === "application_received" ? "newApplication" : "reviewNotice")}</strong>
      <p>{date(notice.created_at)} · {learner(notice.read_at ? "read" : "unread")}</p>
      <Link className="auth-link" href={notice.kind === "instructor_review" ? routes.instructorApply
        : notice.kind === "application_received" ? href("applications") : href("listings", { listing: notice.listing_id ?? "" })}>{t("open")}</Link>
    </div>
    {!notice.read_at && <LearnerRowAction kind="markRead" id={notice.id} />}
  </li>)}</ul> : empty}{paging(notifications.count ?? 0)}</>;
}
