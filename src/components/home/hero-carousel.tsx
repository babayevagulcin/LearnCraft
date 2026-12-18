"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { heroSlides } from "@/data/home";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const imageSizes = "(min-width: 1440px) 640px, (min-width: 901px) 47vw, (min-width: 560px) 83vw, 95vw";

function subscribeToMotion(onChange: () => void) {
  const preference = window.matchMedia(reducedMotion);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

export function HeroCarousel() {
  const t = useTranslations("Hero");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const swipeStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const reduce = useSyncExternalStore(subscribeToMotion, () => window.matchMedia(reducedMotion).matches, () => true);
  const count = heroSlides.length;
  const rotating = !reduce && !paused && !hovered && !focused;

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    swipeStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    if (start?.id !== event.pointerId) return;
    swipeStart.current = null;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) < 45 || Math.abs(x) <= Math.abs(y) * 1.25) return;
    setActive((current) => (current + (x < 0 ? 1 : -1) + count) % count);
  }

  return (
    <div
      className="hero-carousel"
      data-rotating={rotating}
      role="region"
      aria-label={t("carouselLabel")}
      aria-roledescription={t("carouselRole")}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    >
      <div className="hero-photo" onPointerDown={startSwipe} onPointerUp={finishSwipe}
        onLostPointerCapture={() => { swipeStart.current = null; }}>
        {heroSlides.map(({ image, description }, index) => (
          <Image key={image} src={image} alt={t(description)} fill preload={index === 0}
            loading={index === 0 ? undefined : "eager"} sizes={imageSizes}
            className="hero-slide" data-active={index === active} aria-hidden={index !== active} />
        ))}
        <span className="sr-only" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
          {t("slideStatus", { slide: active + 1, total: count })} {t(heroSlides[active].description)}
        </span>
      </div>
      <button type="button" className="home-keyboard-motion hero-carousel-pause" onClick={() => setPaused((value) => !value)}>
        {paused ? t("playSlides") : t("pauseSlides")}
      </button>
      <div className="hero-carousel-controls">
        {heroSlides.map(({ image }, index) => (
          <button key={image} type="button" className="hero-carousel-indicator" aria-current={index === active}
            aria-label={t("slideStatus", { slide: index + 1, total: count })} onClick={() => setActive(index)}>
            <span className="hero-carousel-stroke" aria-hidden="true">
              <span className="hero-carousel-progress" onAnimationEnd={() => {
                setActive((current) => current === index ? (index + 1) % count : current);
              }} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
