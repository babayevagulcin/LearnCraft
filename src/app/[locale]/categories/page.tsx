import { ArrowRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { DirectoryCard } from "@/components/categories/directory-card";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { ScrollRevealObserver } from "@/components/ui/scroll-reveal-observer";
import { routes } from "@/config/routes";
import { categoryCatalog, type CategoryId } from "@/data/categories";
import { exploreListings } from "@/data/explore";
import { heroImage } from "@/data/home";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { catalogReference, developmentCatalog, developmentCatalogEnabled } from "@/lib/supabase/catalog-runtime";
import "@/components/ui/scroll-reveal.css";
import "./categories.css";

type DirectoryProps = { params: Promise<{ locale: string }> };
const featuredIds = ["ceramics", "painting", "traditionalArts"] as const satisfies readonly CategoryId[];

export async function generateMetadata({ params }: DirectoryProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "CategoryDirectory" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  return { title, description, openGraph: { title, description, locale: locale === "az" ? "az_AZ" : "en", type: "website" } };
}

export default async function CategoriesPage({ params }: DirectoryProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([getTranslations("CategoryDirectory"), getTranslations("Navigation")]);
  const database = developmentCatalogEnabled()
    ? await Promise.all([catalogReference(locale), (await developmentCatalog()).categoryCounts()]) : null;
  const items = database?.[0].categories ?? categoryCatalog;
  const counts = new Map<string, number>();
  if (database) {
    for (const row of database[1]) counts.set(row.category_id, row.total);
  } else {
    for (const { category } of exploreListings) counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  const featured = featuredIds.flatMap((id) => items.filter((category) => category.id === id));

  return (
    <div className="category-directory">
      <header className="directory-intro">
        <div className="site-container">
          <nav className="directory-breadcrumb" aria-label={t("breadcrumb")}>
            <ol>
              <li><Link href={routes.home}>{nav("home")}</Link></li>
              <li><ChevronRight size={15} aria-hidden="true" /><span aria-current="page">{nav("categories")}</span></li>
            </ol>
          </nav>
          <div className="directory-hero">
            <div>
              <h1>{t("heading")}</h1>
              <p>{t("description")}</p>
            </div>
            <div className="directory-hero-image">
              <Image src={heroImage} alt="" fill preload sizes="(min-width: 1440px) 540px, (min-width: 800px) 42vw, 94vw" />
            </div>
          </div>
        </div>
      </header>

      <div className="site-container directory-content">
        {featured.length > 0 && (
          <section aria-labelledby="directory-featured-title">
            <div className="directory-section-heading">
              <h2 id="directory-featured-title">{t("featuredTitle")}</h2>
              <p>{t("featuredDescription")}</p>
            </div>
            <StaggerContainer className="directory-featured">
              {featured.map((category, index) => (
                <StaggerItem key={category.id} threshold={0.12}>
                  <DirectoryCard category={category} count={counts.get(category.id) ?? 0} layout={index === 0 ? "lead" : "feature"} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </section>
        )}

        <section className="directory-collection-section" aria-labelledby="directory-collection-title">
          <div className="directory-section-heading">
            <h2 id="directory-collection-title">{t("collectionTitle")}</h2>
            <p>{t("collectionDescription")}</p>
          </div>
          {items.length ? (
            <StaggerContainer className="directory-collection" interval={55}>
              {items.map((category) => (
                <StaggerItem key={category.id} threshold={0.12} distance={24} mobileDistance={12}>
                  <DirectoryCard category={category} count={counts.get(category.id) ?? 0} layout="collection" />
                </StaggerItem>
              ))}
            </StaggerContainer>
          ) : (
            <div className="directory-state">
              <h3>{t("emptyTitle")}</h3>
              <p>{t("emptyDescription")}</p>
              <Link href={routes.explore} className="button button-primary">{t("ctaAction")}</Link>
            </div>
          )}
        </section>

        <ScrollReveal as="section" className="directory-cta" aria-labelledby="directory-cta-title" distance={24}>
          <div>
            <h2 id="directory-cta-title">{t("ctaTitle")}</h2>
            <p>{t("ctaDescription")}</p>
          </div>
          <Link href={routes.explore} className="button button-cta">
            {t("ctaAction")} <ArrowRight className="button-arrow" size={17} aria-hidden="true" />
          </Link>
        </ScrollReveal>
      </div>
      <ScrollRevealObserver selector=".category-directory [data-scroll-reveal], .site-footer [data-scroll-reveal]" />
    </div>
  );
}
