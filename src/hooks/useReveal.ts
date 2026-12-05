import { useEffect, type RefObject } from "react";

export function useReveal(ref: RefObject<HTMLElement | null>, routeKey: string) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const elements = Array.from(
      root.querySelectorAll<HTMLElement>(".page-section, .demo-card, .chart-row"),
    );
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach((element) => element.classList.add("reveal-visible"));
      return;
    }
    elements.forEach((element, index) => {
      element.classList.add("reveal-item");
      element.style.setProperty("--reveal-order", String(index % 4));
    });
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("reveal-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -24px", threshold: 0.05 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [ref, routeKey]);
}
