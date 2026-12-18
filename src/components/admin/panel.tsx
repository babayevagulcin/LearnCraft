import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { authPath, type AuthLocale } from "@/lib/auth/paths";
import { manageAdmin } from "@/lib/admin/actions";
import { adminStatuses, asRecord, field, type AdminAccount, type AdminSection } from "@/lib/admin/data";
import type { Json } from "@/lib/supabase/database.types";
import { AdminForm } from "./form";

type Data = Record<string, Json | undefined>;
type Translator = Awaited<ReturnType<typeof getTranslations<"Admin">>>;
const sectionHref = (tab: AdminSection, query: Record<string, string | number> = {}) => ({ pathname: routes.admin, query: { tab, ...query } });
const labels = ["pending","approved","rejected","draft","in_review","published","archived","learner","instructor",
  "moderator","admin","open","reviewing","resolved","dismissed","instructors","instructor_applications","listings","reports",
  "users","categories","subcategories","platform_settings","course","workshop","individual","center"] as const;

function stateLabel(t: Translator, value: string) {
  const key = labels.find((label) => label === value);
  return key ? t(`states.${key}`) : value;
}

function TaxonomyForm({ id = "", data = {}, parentOptions, t }: {
  id?: string; data?: Data; parentOptions?: { id: string; title: string }[]; t: Translator;
}) {
  const subcategory = Boolean(parentOptions);
  return <AdminForm action={manageAdmin.bind(null, subcategory ? "saveSubcategory" : "saveCategory", id)} label={t("save")}>
    {subcategory && (id ? <input type="hidden" name="parent" value={field(data.parent)} /> :
      <label>{t("parent")}<select name="parent" required defaultValue=""><option value="">{t("choose")}</option>
        {parentOptions?.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}</select></label>)}
    <div className="instructor-fields">
      <label>{t("nameAz")}<input name="nameAz" required minLength={2} maxLength={120} defaultValue={field(data.nameAz)} /></label>
      <label>{t("nameEn")}<input name="nameEn" maxLength={120} defaultValue={field(data.nameEn)} /></label>
      <label>{t("slug")}<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} defaultValue={field(data.slug)} /></label>
    </div>
    {!subcategory && <>
      <label>{t("descriptionAz")}<textarea name="descriptionAz" maxLength={2000} defaultValue={field(data.descriptionAz)} /></label>
      <label>{t("descriptionEn")}<textarea name="descriptionEn" maxLength={2000} defaultValue={field(data.descriptionEn)} /></label>
      <label className="admin-check"><input name="home" type="checkbox" defaultChecked={data.home === true} />{t("showHome")}</label>
    </>}
  </AdminForm>;
}

async function ListingMedia({ account, data }: { account: AdminAccount; data: Data }) {
  const images = Array.isArray(data.images) ? data.images.map(asRecord).slice(0, 12) : [];
  const photos = await Promise.all(images.map(async (photo) => {
    const path = field(photo.path);
    if (!path) return { source: field(photo.asset), alt: field(photo.alt), storage: false };
    const signed = await account.client.storage.from("listing-media").createSignedUrl(path, 120);
    return { source: signed.data?.signedUrl ?? "", alt: field(photo.alt), storage: true };
  }));
  return <div className="instructor-media">{photos.filter((photo) => photo.source).map((photo) =>
    <Image key={photo.source} alt={photo.alt} src={photo.source} width={200} height={130} unoptimized={photo.storage} />)}</div>;
}

export async function AdminPanel({ account, locale, tab, q, state, sort, kind, page }: {
  account: AdminAccount; locale: AuthLocale; tab: AdminSection; q: string; state: string; sort: string; kind: string; page: number;
}) {
  const [t, formatter] = await Promise.all([getTranslations("Admin"), getFormatter()]);
  const response = await account.client.rpc("admin_dashboard", {
    p_section: tab, p_query: q, p_status: state, p_sort: sort, p_page: page, p_locale: locale, p_kind: kind,
  }).single();
  if (response.error) return <p className="auth-notice auth-error" role="alert">{t(response.error.code === "PGRST202" ? "deploymentPending" : "result.failed")}</p>;
  const payload = asRecord(response.data?.result);
  if (tab === "overview") return <dl className="instructor-stats">
    {(["users", "instructors", "instructorApplications", "listings", "pendingListings", "applications", "reports", "categories"] as const)
      .map((key) => <div key={key}><dt>{t(`counts.${key}`)}</dt><dd>{formatter.number(Number(payload[key] ?? 0))}</dd></div>)}
  </dl>;
  if (tab === "settings") return <AdminForm action={manageAdmin.bind(null, "saveSettings", "default")} label={t("save")}>
    <p>{t("settingsHint")}</p>
    <label className="admin-check"><input name="training" type="checkbox" defaultChecked={payload.training_applications === true} />{t("trainingIntake")}</label>
    <label className="admin-check"><input name="instructor" type="checkbox" defaultChecked={payload.instructor_applications === true} />{t("instructorIntake")}</label>
  </AdminForm>;
  const rows = Array.isArray(payload.items) ? payload.items.map(asRecord) : [];
  const total = Number(payload.total ?? 0);
  const kinds = tab === "listings" ? ["course", "workshop"] : tab === "instructorApplications" || tab === "instructors" ? ["individual", "center"] : [];
  const taxonomy = tab === "categories" || tab === "subcategories";
  const options = tab === "subcategories" ? await account.client.from("categories").select("id,name_az,name_en").order("name_az") : null;
  if (options?.error) return <p role="alert">{t("result.failed")}</p>;
  const parentOptions = options?.data?.map((row) => ({ id: row.id, title: locale === "en" ? row.name_en || row.name_az : row.name_az }));
  const stateKeys = adminStatuses[tab];
  const values = { q, status: state, sort, kind };

  return <>
    <form action={authPath(locale, routes.admin)} method="get" className="admin-filter auth-form">
      <input type="hidden" name="tab" value={tab} />
      <label>{t("search")}<input name="q" type="search" maxLength={100} defaultValue={q} /></label>
      {stateKeys.length > 0 && <label>{t("status")}<select name="status" defaultValue={state}>
        <option value="">{t("all")}</option>{stateKeys.map((value) => <option value={value} key={value}>{stateLabel(t, value)}</option>)}
      </select></label>}
      {kinds.length > 0 && <label>{t("kind")}<select name="kind" defaultValue={kind}>
        <option value="">{t("all")}</option>{kinds.map((value) => <option value={value} key={value}>{stateLabel(t, value)}</option>)}
      </select></label>}
      {!taxonomy && <label>{t("sort")}<select name="sort" defaultValue={sort}>
        <option value="latest">{t("latest")}</option><option value="oldest">{t("oldest")}</option><option value="title">{t("alphabetical")}</option>
      </select></label>}
      <button className="button button-primary" type="submit">{t("filter")}</button>
      {(q || state || kind || sort !== "latest") && <Link className="auth-link" href={sectionHref(tab)}>{t("clear")}</Link>}
    </form>
    {taxonomy && <details className="admin-record"><summary>{t("add")}</summary><TaxonomyForm parentOptions={parentOptions} t={t} /></details>}
    <p className="admin-result-count" role="status">{t("matches", { count: total })}</p>
    {rows.length === 0 ? <p className="auth-description">{t("empty")}</p> : <ul className="learner-items">
      {rows.map((row) => {
        const id = field(row.id), status = field(row.state), data = asRecord(row.data);
        const statusText = status ? stateLabel(t, status) : "";
        const created = field(row.created_at);
        const date = created ? formatter.dateTime(new Date(created), { dateStyle: "medium", timeZone: "Asia/Baku" }) : "";
        const review = ((tab === "instructorApplications" && status === "pending") || (tab === "listings" && status === "in_review")) && data.own !== true;
        return <li key={id} className="admin-record">
          <h3>{field(row.title)}</h3>
          <p className="auth-description">{[statusText, date, stateLabel(t, field(data.kind))].filter(Boolean).join(" · ")}</p>
          {field(row.detail) && <p className="instructor-message">{field(row.detail)}</p>}
          {field(data.feedback) && <p className="auth-notice">{field(data.feedback)}</p>}
          {tab === "history" && <p>{stateLabel(t, field(data.from))} → {stateLabel(t, field(data.to))}
            {field(data.actor) && <> · {t("actor")} <bdi>{field(data.actor)}</bdi></>}</p>}
          {tab === "listings" && <details><summary>{t("preview")}</summary>
            <p>{field(data.summary)}</p><p>{field(data.instructor)} · {String(data.price ?? "")} AZN</p>
            {Array.isArray(data.sessions) && <ul>{data.sessions.map(asRecord).map((entry) => <li key={field(entry.start)}>
              {formatter.dateTime(new Date(field(entry.start)), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Baku" })}
            </li>)}</ul>}
            <ListingMedia account={account} data={data} />
            {status === "published" && <Link className="auth-link" href={`${data.kind === "course" ? routes.courses : routes.workshops}/${field(data.slug)}`}>{t("publishedPage")}</Link>}
          </details>}
          {review && <AdminForm action={manageAdmin.bind(null, tab === "listings" ? "reviewListing" : "reviewInstructor", id)} label={t("review")}>
            <label>{t("decision")}<select name="status" required defaultValue=""><option value="" disabled>{t("choose")}</option>
              <option value="approved">{t("approve")}</option><option value="rejected">{t("reject")}</option></select></label>
            <label>{t("feedback")}<textarea name="feedback" maxLength={1000} rows={2} /></label>
          </AdminForm>}
          {tab === "listings" && status === "published" && <AdminForm action={manageAdmin.bind(null, "archiveListing", id)} label={t("archive")} />}
          {tab === "users" && <><p>{Array.isArray(data.roles) ? data.roles.map((role) => stateLabel(t, field(role))).join(" · ") : ""}</p>
            {data.own !== true && status !== "admin" && <AdminForm action={manageAdmin.bind(null, "setModerator", id)} label={t(status === "moderator" ? "revokeModerator" : "grantModerator")}>
              <input type="hidden" name="status" value={status === "moderator" ? "revoke" : "grant"} />
            </AdminForm>}</>}
          {tab === "instructors" && data.own !== true && (status === "approved" || (status === "rejected" && data.suspended === true)) &&
            <AdminForm action={manageAdmin.bind(null, "setInstructorStatus", id)} label={t(status === "approved" ? "suspend" : "restore")}>
              <input type="hidden" name="status" value={status === "approved" ? "rejected" : "approved"} />
            </AdminForm>}
          {taxonomy && <details><summary>{t("edit")}</summary><TaxonomyForm id={id} data={data} parentOptions={parentOptions} t={t} /></details>}
          {tab === "reports" && (status === "open" || status === "reviewing") &&
            <AdminForm action={manageAdmin.bind(null, "reviewReport", id)} label={t("save")}>
              <label>{t("decision")}<select name="status" required defaultValue=""><option value="" disabled>{t("choose")}</option>
                {status === "open" && <option value="reviewing">{t("states.reviewing")}</option>}
                <option value="resolved">{t("states.resolved")}</option><option value="dismissed">{t("states.dismissed")}</option></select></label>
              <label>{t("resolution")}<textarea maxLength={1000} rows={2} name="feedback" defaultValue={field(data.feedback)} /></label>
            </AdminForm>}
        </li>;
      })}
    </ul>}
    {(page > 1 || page * 15 < total) && <nav className="learner-pagination" aria-label={t("pagination")}>
      {page > 1 && <Link className="auth-link" href={sectionHref(tab, { ...values, page: page - 1 })}>{t("previous")}</Link>}
      {page * 15 < total && page < 10000 && <Link className="auth-link" href={sectionHref(tab, { ...values, page: page + 1 })}>{t("next")}</Link>}
    </nav>}
  </>;
}
