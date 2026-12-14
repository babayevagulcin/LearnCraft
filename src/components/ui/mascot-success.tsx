"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { BrandMascot } from "@/components/site/brand-mascot";
import "./mascot-success.css";

const mascotWidth = 84;
const edgeInset = 6;

export function MascotSuccess({ anchor }: { anchor: RefObject<HTMLElement | null> }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [finished, setFinished] = useState(false);

  useLayoutEffect(() => {
    const target = anchor.current;
    const element = frame.current;
    if (!target || !element) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const header = document.getElementById("navbar");
    const below = target.getBoundingClientRect().top < (header?.getBoundingClientRect().bottom ?? 0) + mascotWidth;
    if (below) element.dataset.placement = "below";

    function position() {
      if (!target || !element) return;
      const rect = target.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      const x = Math.min(Math.max(edgeInset, rect.left + (rect.width - mascotWidth) / 2), width - mascotWidth - edgeInset);
      element.style.left = `${x}px`;
      element.style.top = `${below ? rect.bottom : rect.top - mascotWidth}px`;
      element.style.visibility = rect.bottom > headerBottom && rect.top < height ? "visible" : "hidden";
    }

    position();
    window.addEventListener("scroll", position, { capture: true, passive: true });
    window.addEventListener("resize", position);
    const stop = () => setFinished(true);
    reducedMotion.addEventListener("change", stop);
    return () => {
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
      reducedMotion.removeEventListener("change", stop);
    };
  }, [anchor, finished]);

  if (finished || typeof document === "undefined") return null;

  return createPortal(
    <span
      ref={frame}
      className="mascot-success"
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.animationName === "lc-success-emerge") setFinished(true);
      }}
    >
      <BrandMascot pose="success" />
    </span>,
    document.body,
  );
}
