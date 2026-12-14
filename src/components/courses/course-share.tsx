"use client";

import { Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

export function CourseShare({ path, title }: { path: string; title: string }) {
  const t = useTranslations("CourseDetails");
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [link, setLink] = useState("");

  async function share() {
    const url = new URL(path, window.location.origin).href;
    setStatus("idle");
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setLink(url);
      setStatus("manual");
    }
  }

  return (
    <div className="course-share">
      <button type="button" className="icon-button" aria-label={t("share")} onClick={share}><Share2 size={18} /></button>
      {status === "copied" && <span role="status">{t("copied")}</span>}
      {status === "manual" && <label>{t("manual")}<input type="url" value={link} readOnly onFocus={(event) => event.currentTarget.select()} /></label>}
    </div>
  );
}
