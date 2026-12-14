import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { findCategoryBySlug } from "@/data/category-details";
import { routing } from "@/i18n/routing";

// Reject unknown slugs before the nested loading boundary can stream its fallback.
export default async function CategoryLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale) || !findCategoryBySlug(slug)) notFound();
  setRequestLocale(locale);
  return children;
}
