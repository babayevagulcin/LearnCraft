"use client";

import { Heart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { MascotSuccess } from "@/components/ui/mascot-success";
import { routes } from "@/config/routes";
import { authPath, queryPath, returnPath } from "@/lib/auth/paths";
import { useFavorites } from "./favorite-provider";

export function FavoriteButton({ title, listingId, initiallySaved = false }: {
  title: string; listingId?: string; initiallySaved?: boolean;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [pending, setPending] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [feedback, setFeedback] = useState<"saved" | "removed" | "failed" | null>(null);
  const favorites = useFavorites();
  const t = useTranslations("Courses");
  const learner = useTranslations("Learner");
  const locale = useLocale() === "en" ? "en" : "az";
  const router = useRouter();
  const saved = favorites?.status === "authenticated" && listingId ? favorites.listingIds.has(listingId) : initiallySaved;
  const label = t(saved ? "unfavorite" : "favorite", { title });

  async function toggle() {
    if (!listingId || !favorites?.enabled || pending) return;
    function signIn() {
      const target = returnPath(locale, window.location.pathname + window.location.search + window.location.hash);
      router.push(queryPath(authPath(locale, routes.signIn), { returnTo: target }));
    }
    if (favorites.status === "guest") return signIn();
    setPending(true);
    setFeedback(null);
    setCelebrate(false);
    const outcome = await favorites.change(listingId, !saved);
    setPending(false);
    if (outcome === "guest") return signIn();
    if (outcome !== "saved") return setFeedback("failed");
    setFeedback(saved ? "removed" : "saved");
    setCelebrate(!saved);
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="favorite-button"
        aria-pressed={saved}
        aria-label={label}
        title={listingId ? label : learner("unavailable")}
        aria-busy={pending || favorites?.status === "loading"}
        disabled={!listingId || !favorites?.enabled || pending || favorites.status === "loading"}
        onClick={toggle}
      >
        <Heart size={18} aria-hidden="true" />
      </button>
      {feedback && <span role="status" className="sr-only">{learner(`favorite.${feedback}`)}</span>}
      {feedback === "failed" && <span className="favorite-error" aria-hidden="true">{learner("favorite.failed")}</span>}
      {celebrate && saved && <MascotSuccess anchor={buttonRef} />}
    </>
  );
}
