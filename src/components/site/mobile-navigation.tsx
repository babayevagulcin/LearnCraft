"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet";
import { BrandLogo } from "./brand-logo";
import { PrimaryNavigation } from "./primary-navigation";

export function MobileNavigation() {
  const t = useTranslations("Navigation");

  return (
    <div className="mobile-navigation">
      <Sheet>
        <SheetTrigger asChild>
          <button type="button" className="icon-button" aria-label={t("openMenu")}>
            <Menu size={22} aria-hidden="true" />
          </button>
        </SheetTrigger>
        <SheetContent aria-describedby={undefined}>
          <SheetTitle className="sr-only">{t("menuTitle")}</SheetTitle>
          <div className="drawer-header">
            <SheetClose asChild><BrandLogo /></SheetClose>
            <SheetClose asChild>
              <button type="button" className="icon-button" aria-label={t("closeMenu")}>
                <X size={22} aria-hidden="true" />
              </button>
            </SheetClose>
          </div>
          <PrimaryNavigation inDrawer />
          <SheetClose asChild>
            <Link className="button button-primary" href={routes.signIn}>
              {t("signIn")}
            </Link>
          </SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}
