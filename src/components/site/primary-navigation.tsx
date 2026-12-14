"use client";

import { useTranslations } from "next-intl";
import { primaryNavigation, routes } from "@/config/routes";
import { Link, usePathname } from "@/i18n/navigation";
import { SheetClose } from "../ui/sheet";

export function PrimaryNavigation({ inDrawer = false }: { inDrawer?: boolean }) {
  const t = useTranslations("Navigation");
  const pathname = usePathname();

  return (
    <nav className={inDrawer ? "drawer-nav" : "desktop-nav"} aria-label={t("label")}>
      <ul>
        {primaryNavigation.map((key) => {
          const href = routes[key];
          const link = (
            <Link href={href} aria-current={pathname === href ? "page" : undefined}>
              {t(key)}
            </Link>
          );

          return (
            <li key={key}>
              {inDrawer ? <SheetClose asChild>{link}</SheetClose> : link}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
