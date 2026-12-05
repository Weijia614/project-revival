import { useEffect, useRef, useState, type RefObject } from "react";

// Each instance runs once on entry, with the final value available to assistive technology.
export function useAnimatedProgress(duration = 900, delay = 0): { ref: RefObject<HTMLSpanElement | null>; progress: number } {
  const ref = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let started: number | null = null;
    let finished = false;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animate = (now: number) => {
      started ??= now + delay;
      const t = Math.max(0, Math.min(1, (now - started) / duration));
      setProgress(t === 1 ? 1 : 1 - Math.pow(1 - t, 3));
      if (t < 1 && !finished) frame = requestAnimationFrame(animate);
    };
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setProgress(0);
      frame = requestAnimationFrame(animate);
    }, { threshold: 0.05 });
    // The number and bar in a card share the same observation boundary.
    observer.observe(element.closest(".accuracy-card, .accuracy-summary, .stat-tile, .scenario-accuracy-row") ?? element);
    const reduce = () => {
      if (!media.matches) return;
      finished = true;
      cancelAnimationFrame(frame);
      setProgress(1);
      observer.disconnect();
    };
    media.addEventListener("change", reduce);
    return () => { finished = true; cancelAnimationFrame(frame); observer.disconnect(); media.removeEventListener("change", reduce); };
  }, [duration, delay]);
  return { ref, progress };
}

export function AnimatedNumber({ value, decimals = 0, suffix = "", delay = 0 }: { value: number; decimals?: number; suffix?: string; delay?: number }) {
  const { ref, progress } = useAnimatedProgress(900, delay);
  const final = `${value.toFixed(decimals)}${suffix}`;
  return <span ref={ref} className="animated-number"><span className="sr-only">{final}</span><span aria-hidden="true">{(value * progress).toFixed(decimals)}{suffix}</span></span>;
}

export function AnimatedProgress({ value, delay = 0 }: { value: number; delay?: number }) {
  const { ref, progress } = useAnimatedProgress(900, delay);
  return <span ref={ref} className="animated-progress" aria-hidden="true" style={{ width: `${value * progress}%` }} />;
}