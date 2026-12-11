"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

export type TabItem = {
  id: string;
  label: string;
  /** Ankernaam (zonder #) waarmee een link op de pagina dit tabblad opent. */
  hash?: string;
  panel: React.ReactNode;
};

/**
 * Toegankelijke tabs (WAI-ARIA): pijltjestoetsen, Home en End, alle panelen blijven
 * gemonteerd zodat bijvoorbeeld de kaderproef zijn staat behoudt.
 */
export default function Tabs({ tabs, label, inCard = false }: { tabs: TabItem[]; label: string; /** Staat de tabbalk in een kaart met 1rem opvulling, dan loopt hij tot de kaartrand. */ inCard?: boolean }) {
  const uid = useId();
  const [active, setActive] = useState(tabs[0].id);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const listRef = useRef<HTMLDivElement>(null);
  // Op smalle schermen scrolt de tabbalk: laat met een vervaagde rand zien aan welke kant meer tabs staan.
  const [edge, setEdge] = useState({ left: false, right: false });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () =>
      setEdge({
        left: list.scrollLeft > 4,
        right: list.scrollLeft + list.clientWidth < list.scrollWidth - 4,
      });
    const t = setTimeout(measure, 0);
    list.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t);
      list.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const fromHash = useCallback(() => {
    const h = window.location.hash.slice(1);
    const hit = tabs.find((t) => t.hash === h || t.id === h);
    if (hit) setActive(hit.id);
  }, [tabs]);

  useEffect(() => {
    const t = setTimeout(fromHash, 0);
    window.addEventListener("hashchange", fromHash);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [fromHash]);

  // Houd het actieve tabblad in beeld in de scrollbare tabbalk, zonder de pagina zelf te scrollen.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = refs.current[active];
    const list = el?.parentElement;
    if (!el || !list) return;
    const left = el.offsetLeft - list.offsetLeft;
    if (left < list.scrollLeft || left + el.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: left - 24, behavior: "smooth" });
    }
  }, [active]);

  const onKey = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === active);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setActive(tabs[n].id);
    refs.current[tabs[n].id]?.focus();
  };

  return (
    <div>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={onKey}
        style={{
          maskImage: `linear-gradient(to right, ${edge.left ? "transparent, #000 2.5rem" : "#000, #000"}, ${edge.right ? "#000 calc(100% - 3rem), transparent" : "#000, #000"})`,
          WebkitMaskImage: `linear-gradient(to right, ${edge.left ? "transparent, #000 2.5rem" : "#000, #000"}, ${edge.right ? "#000 calc(100% - 3rem), transparent" : "#000, #000"})`,
        }}
        className={`${inCard ? "-mx-4 scroll-px-4 px-4" : "-mx-6 scroll-px-6 px-6"} flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden`}
      >
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              ref={(el) => { refs.current[t.id] = el; }}
              role="tab"
              type="button"
              id={`${uid}-tab-${t.id}`}
              aria-selected={on}
              aria-controls={`${uid}-panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(t.id)}
              className={`min-h-11 shrink-0 snap-start whitespace-nowrap rounded-full px-5 py-2 font-semibold ring-1 transition ${
                on ? "bg-ink text-white ring-ink" : "bg-white text-slate-700 ring-slate-300 hover:ring-slate-500"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${uid}-panel-${t.id}`}
          aria-labelledby={`${uid}-tab-${t.id}`}
          hidden={t.id !== active}
          className="mt-6"
        >
          {t.panel}
        </div>
      ))}
    </div>
  );
}
