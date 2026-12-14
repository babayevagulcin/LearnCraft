"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { MascotSuccess } from "@/components/ui/mascot-success";

export function FavoriteButton({ title }: { title: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [saved, setSaved] = useState(false);
  const t = useTranslations("Courses");

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="favorite-button"
        aria-pressed={saved}
        aria-label={t("favorite", { title })}
        title={t(saved ? "unfavorite" : "favorite", { title })}
        onClick={() => setSaved((previous) => !previous)}
      >
        <Heart size={18} aria-hidden="true" />
      </button>
      {saved && <MascotSuccess anchor={buttonRef} />}
    </>
  );
}
