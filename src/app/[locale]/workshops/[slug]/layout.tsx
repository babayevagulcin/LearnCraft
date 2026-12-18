import type { ReactNode } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { listingExists } from "@/lib/listing-detail";
import "../../courses/[slug]/course-detail.css";

export default async function WorkshopLayout({ children, params }: {
  children: ReactNode; params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale) || !await listingExists("workshop", slug, locale)) notFound();
  setRequestLocale(locale);
  return children;
}
