import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getCourseDetails } from "@/data/course-details";
import { routing } from "@/i18n/routing";
import "./course-detail.css";

export default async function CourseLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  // Resolve before the loading boundary streams so unknown courses return a 404.
  if (!hasLocale(routing.locales, locale) || !getCourseDetails(slug)) notFound();
  setRequestLocale(locale);
  return children;
}
