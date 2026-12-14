"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { workshopSorts, type WorkshopQuery } from "@/lib/workshop-query";

export function WorkshopFilterDrawer({ count, children }: { count: number; children: ReactNode }) {
  const t = useTranslations("WorkshopEvents");
  return (
    <div className="workshop-filter-trigger">
      <Sheet>
        <SheetTrigger asChild>
          <button type="button" className="button button-outline">
            <SlidersHorizontal size={17} aria-hidden="true" />{count ? t("filtersCount", { count }) : t("filters")}
          </button>
        </SheetTrigger>
        <SheetContent aria-describedby={undefined} data-workshop-sheet="">
          <div className="workshop-sheet-heading">
            <SheetTitle>{t("filters")}</SheetTitle>
            <SheetClose asChild><button type="button" className="icon-button" aria-label={t("close")}><X size={20} aria-hidden="true" /></button></SheetClose>
          </div>
          {children}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function WorkshopSort({ value }: { value: WorkshopQuery["sort"] }) {
  const t = useTranslations("WorkshopEvents");
  return (
    <>
      <label className="event-sort-label">
        <span>{t("sortLabel")}</span>
        <select name="sort" defaultValue={value} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
          {workshopSorts.map((sort) => <option key={sort} value={sort}>{t(`sort.${sort}`)}</option>)}
        </select>
      </label>
      <noscript><button type="submit" className="button button-outline">{t("sortAction")}</button></noscript>
    </>
  );
}
