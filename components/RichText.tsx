import Link from "next/link";

/** Zet [tekst](/pad) in gidsteksten om naar interne links. Alleen paden die met "/" beginnen worden een link. */
export default function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\(\/[^)\s]*\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
        return m ? (
          <Link key={i} href={m[2]} className="font-medium text-accent underline">
            {m[1]}
          </Link>
        ) : (
          part
        );
      })}
    </>
  );
}
