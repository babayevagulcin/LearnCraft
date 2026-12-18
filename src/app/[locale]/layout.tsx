import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { ThemeProvider } from "@/components/site/theme-provider";
import { BackToTop } from "@/components/ui/back-to-top";
import { AssistantChat } from "@/components/assistant/assistant-chat";
import { routing } from "@/i18n/routing";
import { developmentAuthConfig } from "@/lib/auth/config";
import { FavoriteProvider } from "@/components/home/favorite-provider";
import { catalogMode, presentationDemoEnabled } from "@/lib/supabase/development-target";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "../globals.css";
import "@/components/ui/button-motion.css";
import "@/components/site/site-interactions.css";
import "@/components/ui/floating-controls.css";
import "@/components/ui/select.css";

type LocaleParams = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: "Site" });
  const demo = presentationDemoEnabled();
  return {
    title: demo ? `${t("demoTitle")} · ${t("title")}` : t("title"),
    description: t("description"),
    ...(demo && { robots: { index: false, follow: false } }),
    icons: { icon: { url: "/monogram.svg", type: "image/svg+xml" } },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleParams & { children: ReactNode }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("Site");
  const demo = presentationDemoEnabled();

  return (
    <html lang={locale} suppressHydrationWarning>
      {/* ColorZilla can add cz-shortcut-listen to body before React hydrates. */}
      <body suppressHydrationWarning>
        <ThemeProvider>
          <NextIntlClientProvider>
            <a className="skip-link" href="#main-content">{t("skip")}</a>
            <FavoriteProvider enabled={Boolean(developmentAuthConfig()) && catalogMode() === "hosted"}>
              <SiteHeader />
              <main id="main-content" tabIndex={-1}>
                {demo && <p className="bg-secondary px-4 py-2 text-center text-sm text-foreground">{t("demoNotice")}</p>}
                {children}
              </main>
            </FavoriteProvider>
            <SiteFooter />
            <div className="floating-controls">
              <BackToTop />
              {process.env.NODE_ENV !== "production" && <AssistantChat />}
            </div>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
