"use client";

import { Globe2, Moon, Sun } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import { usePathname, useRouter } from "@/i18n/navigation";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("Navigation");

  function toggleTheme() {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    if (
      document.startViewTransition &&
      document.querySelector(".home-page") &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      // Commit the theme before the browser takes the new view snapshot.
      document.startViewTransition(() => flushSync(() => setTheme(nextTheme)));
      return;
    }

    setTheme(nextTheme);
  }

  return (
    <button
      type="button"
      className="icon-button theme-toggle"
      aria-label={t("theme")}
      title={t("theme")}
      onClick={toggleTheme}
    >
      <Moon className="moon-icon" size={18} aria-hidden="true" />
      <Sun className="sun-icon" size={19} aria-hidden="true" />
    </button>
  );
}

export function LanguageSwitch() {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const destination = locale === "az" ? "en" : "az";

  function switchLanguage() {
    const { search, hash } = window.location;
    router.replace(`${pathname}${search}${hash}`, {
      locale: destination,
      scroll: false,
    });
  }

  return (
    <button
      type="button"
      className="icon-button language-switch"
      aria-label={t("language")}
      onClick={switchLanguage}
    >
      <Globe2 size={17} aria-hidden="true" />
      <span lang={locale}>{locale.toUpperCase()}</span>
    </button>
  );
}
