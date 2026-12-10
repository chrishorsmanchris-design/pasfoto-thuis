"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { FAQ, type FaqItem } from "@/lib/content/faq";

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default function Faq({
  items = FAQ,
  withSchema = false,
  searchable = false,
}: {
  items?: FaqItem[];
  withSchema?: boolean;
  searchable?: boolean;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());

  // Directe link naar een vraag (#slug) klapt die vraag open.
  useEffect(() => {
    const openFromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (items.some((f) => slug(f.q) === hash)) setOpen((s) => new Set(s).add(hash));
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [items]);

  const words = norm(query).split(/\s+/).filter(Boolean);
  const shown = items.filter((f) => words.every((w) => norm(`${f.q} ${f.a}`).includes(w)));
  const allOpen = shown.length > 0 && shown.every((f) => open.has(slug(f.q)));

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <div>
      {withSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}
      {searchable && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor={id} className="text-sm font-semibold">
              Zoek in de vragen
            </label>
            <input
              id={id}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Bijvoorbeeld: bril, baby, levertijd"
              className="input mt-1 bg-white"
            />
          </div>
          <button
            type="button"
            className="btn-secondary justify-center py-2"
            onClick={() => setOpen(allOpen ? new Set() : new Set(shown.map((f) => slug(f.q))))}
          >
            {allOpen ? "Alles dichtklappen" : "Alles openklappen"}
          </button>
        </div>
      )}
      {searchable && (
        <p className="sr-only" aria-live="polite">
          {query ? `${shown.length} ${shown.length === 1 ? "vraag" : "vragen"} gevonden` : ""}
        </p>
      )}
      <div className="divide-y divide-slate-200">
        {shown.map((f) => {
          const key = slug(f.q);
          return (
            <details
              key={key}
              id={key}
              open={open.has(key)}
              onToggle={(e) => {
                const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                setOpen((s) => {
                  if (s.has(key) === isOpen) return s;
                  const next = new Set(s);
                  if (isOpen) next.add(key);
                  else next.delete(key);
                  return next;
                });
              }}
              className="group scroll-mt-24 py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                {f.q}
                <span aria-hidden className="text-slate-400 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-slate-600">{f.a}</p>
            </details>
          );
        })}
      </div>
      {shown.length === 0 && (
        <p className="rounded-xl bg-white p-4 text-slate-600 ring-1 ring-slate-100">
          Geen vraag gevonden over &ldquo;{query}&rdquo;.{" "}
          <Link href="/contact" className="font-semibold text-accent underline">
            Stel je vraag aan ons
          </Link>
          , we antwoorden meestal binnen een werkdag.
        </p>
      )}
    </div>
  );
}
