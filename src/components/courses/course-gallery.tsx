"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { CourseDialog } from "./course-dialog";

type Photo = { src: string; alt: string };

export function CourseGallery({ photos }: { photos: readonly [Photo, ...Photo[]] }) {
  const [index, setIndex] = useState(0);
  const t = useTranslations("CourseDetails");
  const photo = photos[index];
  const step = (amount: number) => setIndex((current) => (current + amount + photos.length) % photos.length);

  return (
    <section className="course-gallery" aria-label={t("gallery")}>
      <Dialog.Root>
        <Dialog.Trigger className="course-gallery-cover" aria-label={t("enlarge", { image: photo.alt })}>
          <Image src={photo.src} unoptimized={photo.src.startsWith("http")} alt={photo.alt} fill sizes="(min-width: 1440px) 860px, (min-width: 980px) 62vw, 94vw" fetchPriority={index === 0 ? "high" : "auto"} />
          <span aria-hidden="true"><Maximize2 size={18} /></span>
        </Dialog.Trigger>
        <CourseDialog title={t("gallery")} className="course-lightbox" onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}>
          <div className="course-lightbox-image">
            <Image src={photo.src} unoptimized={photo.src.startsWith("http")} alt={photo.alt} fill sizes="(min-width: 1040px) 940px, 88vw" />
          </div>
          <div className="course-gallery-navigation">
            <button type="button" className="icon-button" aria-label={t("previous")} onClick={() => step(-1)}><ChevronLeft size={20} /></button>
            <p role="status">{t("position", { current: index + 1, total: photos.length })}</p>
            <button type="button" className="icon-button" aria-label={t("next")} onClick={() => step(1)}><ChevronRight size={20} /></button>
          </div>
        </CourseDialog>
      </Dialog.Root>
      <ul className="course-gallery-thumbnails">
        {photos.map((item, position) => (
          <li key={item.src}>
            <button type="button" aria-pressed={index === position} aria-label={t("thumbnail", { image: item.alt })} onClick={() => setIndex(position)}>
              <Image src={item.src} unoptimized={item.src.startsWith("http")} alt="" fill sizes="80px" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
