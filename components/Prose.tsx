/** Eenvoudige opmaak voor tekstpagina's. */
export default function Prose({ children }: { children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-6 py-12 text-slate-700 [&_a]:underline [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-ink [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_li]:ml-6 [&_li]:list-disc">
      {children}
    </article>
  );
}
