import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["az", "en"],
  defaultLocale: "az",
  localePrefix: "as-needed",
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});
