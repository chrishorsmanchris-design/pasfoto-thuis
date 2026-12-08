import { FAQ, type FaqItem } from "@/lib/content/faq";

export default function Faq({ items = FAQ, withSchema = false }: { items?: FaqItem[]; withSchema?: boolean }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <div className="divide-y divide-slate-200">
      {withSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}
      {items.map((f) => (
        <details key={f.q} className="group py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
            {f.q}
            <span className="text-slate-400 transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-2 text-slate-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
