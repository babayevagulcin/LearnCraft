import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { createPublicSupabaseClient } from "@/lib/supabase/client";
import { catalogMode, hostedDevelopmentConfig } from "@/lib/supabase/development-target";
import "@/components/auth/auth.css";
import "@/components/learner/learner.css";
import "@/components/instructor/instructor.css";

export default async function PublicInstructorPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale) || catalogMode() !== "hosted") notFound();
  setRequestLocale(locale);
  const config = hostedDevelopmentConfig();
  const client = createPublicSupabaseClient(config.url, config.key);
  const t = await getTranslations("Instructor");
  const profile = await client.from("instructors").select("id,name,kind,bio_az,bio_en,categories(name_az,name_en),cities(name_az,name_en)")
    .eq("slug", slug).eq("status", "approved").maybeSingle();
  if (profile.error) return <p className="site-container auth-notice" role="alert">{t("result.failed")}</p>;
  if (!profile.data) notFound();
  const person = profile.data;
  const label = (name: { name_az: string; name_en: string | null } | null) => name && (locale === "en" ? name.name_en || name.name_az : name.name_az);
  const listings = await client.from("listings").select("id,kind,slug,listing_translations(locale,title)")
    .eq("instructor_id", person.id).eq("status", "published").order("published_at", { ascending: false });
  return <section className="site-container instructor-dashboard">
    <div className="auth-panel learner-panel">
      <h1>{person.name}</h1>
      <p>{[t(person.kind), label(person.categories), label(person.cities)].filter(Boolean).join(" · ")}</p>
      <p className="instructor-message">{locale === "en" ? person.bio_en || person.bio_az : person.bio_az}</p>
      <h2 className="instructor-subheading">{t("publicListings")}</h2>
      {listings.error ? <p role="alert">{t("result.failed")}</p> : listings.data.length ? <ul className="learner-items">
        {listings.data.map((item) => {
          const title = item.listing_translations.find((copy) => copy.locale === locale) ?? item.listing_translations.find((copy) => copy.locale === "az");
          return <li className="learner-item" key={item.id}><Link className="auth-link"
            href={`${item.kind === "course" ? routes.courses : routes.workshops}/${item.slug}`}>{title?.title ?? t("untitled")}</Link></li>;
        })}
      </ul> : <p>{t("empty.listings")}</p>}
    </div>
  </section>;
}
