"use client";

import { useEffect } from "react";

const defaultThreshold = .15;

export function ScrollRevealObserver({ selector }: { selector: string }) {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || !("IntersectionObserver" in window)) return;

    const elements = new Set(document.querySelectorAll<HTMLElement>(selector));
    const observers = new Map<number, IntersectionObserver>();
    const pending = new Map<HTMLElement, IntersectionObserver>();

    function finish(element: HTMLElement) {
      pending.get(element)?.unobserve(element);
      pending.delete(element);
      element.dataset.scrollState = "shown";
      element.style.removeProperty("--reveal-order");
    }

    function showOnFocus(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const item = event.target.closest<HTMLElement>("[data-scroll-reveal]");
      if (item && elements.has(item)) finish(item);
    }

    function finishAnimation(event: AnimationEvent) {
      if (event.animationName !== "lc-scroll-reveal" || !(event.target instanceof HTMLElement)) return;
      if (elements.has(event.target)) finish(event.target);
    }

    function stopForReducedMotion() {
      if (!preference.matches) return;
      for (const element of elements) finish(element);
    }

    function reset() {
      for (const observer of observers.values()) observer.disconnect();
      for (const element of elements) {
        delete element.dataset.scrollState;
        element.style.removeProperty("--reveal-order");
      }
    }

    function getObserver(threshold: number) {
      const existing = observers.get(threshold);
      if (existing) return existing;

      const observer = new IntersectionObserver((entries) => {
        const groups = new Map<Element, number>();
        for (const { target, isIntersecting, intersectionRatio } of entries) {
          const element = target as HTMLElement;
          if (!isIntersecting || intersectionRatio < threshold || !pending.has(element)) continue;

          const group = element.hasAttribute("data-scroll-stagger-item")
            ? element.closest("[data-scroll-stagger]")
            : null;
          if (group) {
            const order = groups.get(group) ?? 0;
            element.style.setProperty("--reveal-order", String(order));
            groups.set(group, order + 1);
          }

          pending.delete(element);
          observer.unobserve(element);
          element.dataset.scrollState = "revealing";
        }
      }, { threshold });
      observers.set(threshold, observer);
      return observer;
    }

    try {
      for (const element of elements) {
        const bounds = element.getBoundingClientRect();
        // Keep the first viewport visible, including when the page opens at an anchor.
        if (element.dataset.scrollState || bounds.top < window.innerHeight || !bounds.height) continue;

        const requested = Number(element.dataset.scrollThreshold ?? defaultThreshold);
        const threshold = Math.min(
          Number.isFinite(requested) ? Math.max(0, requested) : defaultThreshold,
          1,
          .95 * window.innerHeight / bounds.height,
        );
        const observer = getObserver(threshold);
        observer.observe(element);
        pending.set(element, observer);
        element.dataset.scrollState = "pending";
      }
    } catch {
      // If observation cannot be installed, leave every target readable.
      reset();
      return;
    }

    document.addEventListener("focusin", showOnFocus);
    document.addEventListener("animationend", finishAnimation);
    preference.addEventListener("change", stopForReducedMotion);
    return () => {
      document.removeEventListener("focusin", showOnFocus);
      document.removeEventListener("animationend", finishAnimation);
      preference.removeEventListener("change", stopForReducedMotion);
      reset();
    };
  }, [selector]);

  return null;
}
