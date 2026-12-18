import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { removeInstructorImage, saveInstructorListing } from "@/lib/instructor/actions";
import { instructorReference, listingFormats, listingLanguages, listingLevels, type InstructorSession, type ownedListing } from "@/lib/instructor/data";
import { curriculumModules } from "@/lib/supabase/catalog-runtime";
import type { AuthLocale } from "@/lib/auth/paths";
import { ImageUpload, InstructorForm } from "./forms";

type Detail = Awaited<ReturnType<typeof ownedListing>>;
const baku = (iso: string) => new Date(Date.parse(iso) + 4 * 3600000).toISOString();

export async function ListingEditor({ listing, locale, session }: { listing: Detail; locale: AuthLocale; session: InstructorSession }) {
  const [t, catalog, reference] = await Promise.all([
    getTranslations({ locale, namespace: "Instructor" }), getTranslations({ locale, namespace: "Courses" }), instructorReference(session),
  ]);
  const localized = (option: { name_az: string; name_en: string | null }) => locale === "en" ? option.name_en || option.name_az : option.name_az;
  const schedule = listing?.listing_schedules.slice().sort((a, b) => a.starts_at.localeCompare(b.starts_at)).map(({ starts_at, ends_at }) => {
    const from = baku(starts_at), to = baku(ends_at);
    return `${from.slice(0, 10)} ${from.slice(11, 16)}-${from.slice(0, 10) === to.slice(0, 10) ? "" : `${to.slice(0, 10)} `}${to.slice(11, 16)}`;
  }).join("\n");
  return <>
    <InstructorForm action={saveInstructorListing.bind(null, locale, listing?.id ?? null)} label={t("saveDraft")}>
      {listing ? <input type="hidden" name="kind" value={listing.kind} /> :
        <label>{t("fields.kind")}<select name="kind"><option value="course">{t("course")}</option><option value="workshop">{t("workshop")}</option></select></label>}
      <div className="instructor-fields">
        <label>{t("fields.category")}<select name="category" required defaultValue={listing?.category_id ?? ""}>
          <option value="">{t("select")}</option>
          {reference.categories.map((item) => <option key={item.id} value={item.id}>{localized(item)}</option>)}
        </select></label>
        <label>{t("fields.subcategory")}<select name="subcategory" defaultValue={listing?.subcategory_id ?? ""}>
          <option value="">{t("optional")}</option>
          {reference.categories.map((category) => <optgroup key={category.id} label={localized(category)}>
            {reference.children.filter((child) => child.category_id === category.id).map((item) => <option key={item.id} value={item.id}>{localized(item)}</option>)}
          </optgroup>)}
        </select></label>
        <label>{t("fields.format")}<select name="format" defaultValue={listing?.format}>
          {listingFormats.map((option) => <option key={option} value={option}>{t(option)}</option>)}
        </select></label>
        <label>{t("fields.city")}<select name="city" defaultValue={listing?.city_slug ?? ""}>
          <option value="">{t("optional")}</option>
          {reference.cities.map((item) => <option key={item.slug} value={item.slug}>{localized(item)}</option>)}
        </select></label>
        <label>{t("fields.venue")}<input name="venue" maxLength={160} defaultValue={listing?.venue ?? ""} /></label>
        <label>{t("fields.level")}<select name="level" defaultValue={listing?.level}>
          {listingLevels.map((option) => <option key={option} value={option}>{catalog(option)}</option>)}
        </select></label>
        <label>{t("fields.price")}<input name="price" type="number" min={0} max={999999.99} step=".01" required defaultValue={listing?.price_azn ?? 0} /></label>
        <label>{t("fields.capacity")}<input name="capacity" type="number" min={1} max={10000} defaultValue={listing?.capacity ?? ""} /></label>
        {listing?.kind !== "workshop" && <label>{t("fields.weeks")}<input name="weeks" type="number" min={1} max={104} defaultValue={listing?.duration_weeks ?? 1} /></label>}
      </div>
      <fieldset className="instructor-languages"><legend>{t("fields.languages")}</legend>
        {listingLanguages.map((language) => <label key={language}><input type="checkbox" name="language" value={language}
          defaultChecked={(listing?.languages ?? ["az"]).includes(language)} />{language.toUpperCase()}</label>)}
      </fieldset>
      <label>{t("fields.schedule")}<textarea name="schedule" rows={3} defaultValue={schedule} placeholder="2027-02-05 11:30-13:30" /></label>
      {(["az", "en"] as const).map((language) => {
        const copy = listing?.listing_translations.find((item) => item.locale === language);
        return <fieldset key={language} className="instructor-copy"><legend>{t(language === "az" ? "azRequired" : "enOptional")}</legend>
          <label>{t("fields.title")}<input name={`title_${language}`} required={language === "az"} maxLength={180} defaultValue={copy?.title} /></label>
          <label>{t("fields.summary")}<textarea name={`summary_${language}`} required={language === "az"} maxLength={500} rows={2} defaultValue={copy?.summary} /></label>
          <label>{t("fields.description")}<textarea name={`description_${language}`} required={language === "az"} maxLength={20000} rows={4} defaultValue={copy?.description} /></label>
          <details><summary>{t("moreFields")}</summary>
            <label>{t("fields.outcomes")}<textarea name={`outcomes_${language}`} defaultValue={copy?.learning_outcomes.join("\n")} /></label>
            <label>{t("fields.curriculum")}<textarea name={`curriculum_${language}`} defaultValue={copy ? curriculumModules(copy.curriculum).map((item) => `${item.title} | ${item.description}`).join("\n") : ""} /></label>
            {(["audience", "prerequisites", "materials", "equipment"] as const).map((key) => <label key={key}>{t(`fields.${key}`)}
              <textarea name={`${key}_${language}`} defaultValue={copy?.[key] ?? ""} /></label>)}
          </details>
        </fieldset>;
      })}
    </InstructorForm>
    {listing && <>
      <h3 className="instructor-subheading">{t("images")}</h3>
      <ListingPhotos listing={listing} session={session} editable />
      <ImageUpload id={listing.id} />
    </>}
  </>;
}

export async function ListingPhotos({ listing, session, editable = false }: { listing: NonNullable<Detail>; session: InstructorSession; editable?: boolean }) {
  const t = await getTranslations("Instructor");
  const photos = await Promise.all(listing.listing_images.slice().sort((a, b) => a.position - b.position).map(async (entry) => {
    if (!entry.object_path) return { ...entry, src: entry.asset_path };
    const result = await session.client.storage.from("listing-media").createSignedUrl(entry.object_path, 120);
    return { ...entry, src: result.data?.signedUrl };
  }));
  return <div className="instructor-media">{photos.map((photo) => <div key={photo.id}>
    {photo.src ? <Image unoptimized={Boolean(photo.object_path)} src={photo.src} alt={photo.alt_az} width={200} height={130} />
      : <p>{photo.alt_az}</p>}
    {editable && <InstructorForm compact action={removeInstructorImage.bind(null, listing.id, photo.id)} label={t("removeImage")} />}
  </div>)}</div>;
}
