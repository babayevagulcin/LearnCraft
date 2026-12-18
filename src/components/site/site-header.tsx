import { AccountLink } from "./account-link";
import { BrandLogo } from "./brand-logo";
import { LanguageSwitch, ThemeToggle } from "./header-controls";
import { HeaderScrollState } from "./header-scroll-state";
import { MobileNavigation } from "./mobile-navigation";
import { PrimaryNavigation } from "./primary-navigation";

export function SiteHeader() {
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
            <AccountLink className="button button-outline header-sign-in" />
            <MobileNavigation />
          </div>
        </div>
      </header>
    </>
  );
}
