"use client";

import { useEffect, useRef } from "react";

export function HeaderScrollState() {
  const sentinel = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const marker = sentinel.current;
    const header = document.getElementById("navbar");
    if (!marker || !header) return;

    const update = () => header.toggleAttribute("data-scrolled", window.scrollY > 0);
    update();

    const Observer = window.IntersectionObserver;
    if (!Observer) {
      window.addEventListener("scroll", update, { passive: true });
      return () => window.removeEventListener("scroll", update);
    }

    const observer = new Observer(update, { threshold: 1 });
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);

  return <span className="site-header-sentinel" ref={sentinel} aria-hidden="true" />;
}
