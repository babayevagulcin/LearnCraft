"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { sorts, type ExploreQuery } from "@/lib/explore-query";

export function ExploreFilterDrawer({ count, children }: { count: number; children: ReactNode }) {
  const t = useTranslations("Explore");

  return (
    <div className="explore-filter-trigger">
      <Sheet>
        <SheetTrigger asChild>
          <button type="button" className="button button-outline">
            <SlidersHorizontal size={17} aria-hidden="true" />
            {count ? t("filtersWithCount", { count }) : t("filters")}
          </button>
        </SheetTrigger>
        <SheetContent aria-describedby={undefined} data-explore-sheet="">
          <div className="explore-sheet-heading">
            <SheetTitle>{t("filters")}</SheetTitle>
            <SheetClose asChild>
              <button type="button" className="icon-button" aria-label={t("close")}>
                <X size={21} aria-hidden="true" />
              </button>
            </SheetClose>
          </div>
          {children}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function ExploreSort({ value }: { value: ExploreQuery["sort"] }) {
  const t = useTranslations("Explore");

  return (
    <>
      <label className="explore-sort-label">
        <span>{t("sortLabel")}</span>
        <select name="sort" defaultValue={value} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
          {sorts.map((sort) => <option key={sort} value={sort}>{t(`sort.${sort}`)}</option>)}
        </select>
      </label>
      <noscript><button type="submit" className="button button-outline">{t("sortAction")}</button></noscript>
    </>
  );
}
