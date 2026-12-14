import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import type { ComponentProps } from "react";
import { BrandMascot } from "./brand-mascot";

type BrandLogoProps = Omit<ComponentProps<typeof Link>, "children" | "href" | "className"> & {
  mascot?: boolean;
};

export function BrandLogo({ mascot = false, ...props }: BrandLogoProps) {
  const t = useTranslations("Site");

  return (
    <Link {...props} className="brand" href={routes.home} aria-label={t("homeLink")}>
      {mascot && <BrandMascot />}
      <svg className="brand-mark" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
        <use href="/monogram.svg#lc-lettermark" />
      </svg>
      <span className="brand-wordmark"><span>Learn</span><span className="brand-craft">Craft</span></span>
    </Link>
  );
}
