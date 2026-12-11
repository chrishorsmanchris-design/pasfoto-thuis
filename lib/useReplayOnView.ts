"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Meldt wanneer een element (vrijwel) volledig in beeld is, zodat een animatie pas dan begint.
 * `runs` telt op bij elke keer dat het element opnieuw in beeld komt (na eerst weg te zijn geweest),
 * zodat de animatie opnieuw vanaf het begin start. Is het element hoger dan het scherm, dan geldt
 * "bijna het hele scherm gevuld" als volledig in beeld.
 */
export function useReplayOnView<T extends Element>(enter = 0.8) {
  // De vaste kopbalk (4rem) en de plakkende knop onderin dekken beeld af: tel die niet mee als zichtbaar.
  const rootMargin = "-64px 0px -88px 0px";
  const ref = useRef<T | null>(null);
  const [runs, setRuns] = useState(0);
  const [active, setActive] = useState(false);
  const activeRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      // Zonder IntersectionObserver spelen we direct af.
      const t = setTimeout(() => {
        activeRef.current = true;
        setActive(true);
        setRuns(1);
      }, 0);
      return () => clearTimeout(t);
    }
    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
    const io = new IntersectionObserver(
      ([e]) => {
        const covers = !!e.rootBounds && e.intersectionRect.height >= enter * e.rootBounds.height;
        const visible = e.isIntersecting && (e.intersectionRatio >= enter || covers);
        if (visible && !activeRef.current) {
          activeRef.current = true;
          setActive(true);
          setRuns((r) => r + 1);
        } else if (!e.isIntersecting || e.intersectionRatio < 0.15) {
          activeRef.current = false;
          setActive(false);
        }
      },
      { threshold: thresholds, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enter, rootMargin]);

  const replay = useCallback(() => {
    activeRef.current = true;
    setActive(true);
    setRuns((r) => r + 1);
  }, []);

  return { ref, runs, active, replay };
}
