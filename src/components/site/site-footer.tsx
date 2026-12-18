import { useTranslations } from "next-intl";
import { primaryNavigation, routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { BrandLogo } from "./brand-logo";
import { LanguageSwitch } from "./header-controls";

export function SiteFooter({ showPresentationNotice }: { showPresentationNotice: boolean }) {
  const t = useTranslations("Footer");
  const nav = useTranslations("Navigation");
  const contact = useTranslations("Contact");

  return (
    <footer className="site-footer">
      <ScrollReveal className="site-container">
        <div className="footer-main">
          <div>
            <BrandLogo />
            <p>{t("description")}</p>
          </div>
          <nav aria-label={t("navigation")}>
            <ul className="footer-links">
              {primaryNavigation.map((key) => (
                <li key={key}><Link href={routes[key]}>{nav(key)}</Link></li>
              ))}
              <li><Link href={routes.contact}>{contact("title")}</Link></li>
              <li><LanguageSwitch /></li>
            </ul>
          </nav>
        </div>
        <div className="footer-legal flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          {showPresentationNotice && <p>{t("demoNotice")}</p>}
        </div>
      </ScrollReveal>
    </footer>
  );
}
