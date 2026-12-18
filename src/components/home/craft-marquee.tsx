import { useTranslations } from "next-intl";
import { categories } from "@/data/home";

export function CraftMarquee() {
  const t = useTranslations("Categories");
  const motion = useTranslations("Hero");

  return (
    <div className="craft-marquee site-container">
      <div className="craft-marquee-panel">
        <label className="home-keyboard-motion craft-marquee-toggle">
          <input type="checkbox" className="sr-only" aria-label={motion("pauseMarquee")} />
          <span aria-hidden="true">{motion("pauseMarquee")}</span>
          <span aria-hidden="true">{motion("resumeMarquee")}</span>
        </label>
        <div className="craft-marquee-window">
          <div className="craft-marquee-track">
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy || undefined} aria-label={copy ? undefined : t("title")}>
                {categories.map(({ id }) => (
                  <li key={id}>{t(id)}<span aria-hidden="true">✦</span></li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
