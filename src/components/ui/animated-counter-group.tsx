"use client";

import { useEffect, useRef, type ReactNode } from "react";

const countDuration = 1400;
const stagger = 100;
const visibilityThreshold = .15;

export function AnimatedCounterGroup({
  locale,
  className,
  children,
}: {
  locale: string;
  className?: string;
  children: ReactNode;
}) {
  const groupRef = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const group = groupRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const Observer = window.IntersectionObserver;
    if (!group || reduced.matches || !Observer) return;

    const counters = Array.from(group.querySelectorAll<HTMLElement>("[data-count-to]"), (element) => ({
      element,
      value: Number(element.dataset.countTo),
    }));
    if (counters.length === 0) return;

    const formatter = new Intl.NumberFormat(locale);
    const target = group.closest("[data-scroll-reveal]") ?? group;
    let observer: IntersectionObserver | undefined;
    let frameId = 0;
    let start = 0;

    function update(now: number) {
      counters.forEach(({ element, value }, index) => {
        const elapsed = now - start - index * stagger;
        const progress = Math.min(1, Math.max(0, elapsed / countDuration));
        const next = formatter.format(Math.floor(value * (1 - (1 - progress) ** 3)));
        if (element.textContent !== next) element.textContent = next;
      });

      if (now - start < countDuration + (counters.length - 1) * stagger) {
        frameId = requestAnimationFrame(update);
      }
    }

    function showFinalValues() {
      observer?.disconnect();
      cancelAnimationFrame(frameId);
      for (const { element, value } of counters) element.textContent = formatter.format(value);
    }

    function onMotionPreferenceChange() {
      if (reduced.matches) showFinalValues();
    }

    try {
      observer = new Observer(([entry]) => {
        if (!entry?.isIntersecting || entry.intersectionRatio < visibilityThreshold) return;
        observer?.disconnect();
        if (reduced.matches) return;

        start = performance.now();
        update(start);
      }, { threshold: visibilityThreshold });
      observer.observe(target);
    } catch {
      observer?.disconnect();
      return;
    }

    reduced.addEventListener("change", onMotionPreferenceChange);
    return () => {
      reduced.removeEventListener("change", onMotionPreferenceChange);
      showFinalValues();
    };
  }, [locale]);

  return <dl className={className} ref={groupRef}>{children}</dl>;
}
