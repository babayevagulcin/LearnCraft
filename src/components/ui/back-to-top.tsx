"use client";

import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import "./back-to-top.css";

const revealOffset = 400;

function focusNavbar() {
  document.getElementById("navbar")?.focus({ preventScroll: true });
}

export function BackToTop() {
  const t = useTranslations("Navigation");
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function updateVisibility() {
      const next = window.scrollY > revealOffset;
      if (!next && document.activeElement === linkRef.current) focusNavbar();
      setVisible(next);
    }

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("pageshow", updateVisibility);
    window.addEventListener("resize", updateVisibility);
    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("pageshow", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  function scrollToTop(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    focusNavbar();
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <a
      ref={linkRef}
      href="#navbar"
      className="icon-button back-to-top"
      aria-label={t("backToTop")}
      aria-hidden={visible ? undefined : true}
      tabIndex={visible ? undefined : -1}
      data-visible={visible}
      onClick={scrollToTop}
    >
      <ArrowUp className="button-arrow" size={21} aria-hidden="true" />
    </a>
  );
}
