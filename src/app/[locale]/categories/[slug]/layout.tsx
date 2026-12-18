import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { findCategoryBySlug } from "@/data/category-details";
import { catalogCategory, developmentCatalogEnabled } from "@/lib/supabase/catalog-runtime";
import { routing } from "@/i18n/routing";

// Reject unknown slugs before the nested loading boundary can stream its fallback.
export default async function CategoryLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const category = developmentCatalogEnabled() ? await catalogCategory(slug, locale) : findCategoryBySlug(slug);
  if (!category) notFound();
  setRequestLocale(locale);
  return children;
}
