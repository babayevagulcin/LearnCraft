import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./brand-logo";
import { LanguageSwitch, ThemeToggle } from "./header-controls";
import { HeaderScrollState } from "./header-scroll-state";
import { MobileNavigation } from "./mobile-navigation";
import { PrimaryNavigation } from "./primary-navigation";

export function SiteHeader() {
  const t = useTranslations("Navigation");

  return (
    <>
      <HeaderScrollState />
      <header className="site-header" id="navbar" tabIndex={-1}>
        <div className="site-container header-layout">
          <BrandLogo mascot />
          <PrimaryNavigation />
          <div className="header-controls">
            <ThemeToggle />
            <LanguageSwitch />
            <Link className="button button-outline header-sign-in" href={routes.signIn}>
              {t("signIn")}
            </Link>
            <MobileNavigation />
          </div>
        </div>
      </header>
    </>
  );
}
