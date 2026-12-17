import Link from "next/link";

/**
 * Opmaak voor gidsteksten: [tekst](/pad) wordt een interne link en **tekst** wordt vetgedrukt.
 * Alleen paden die met "/" beginnen worden een link.
 */
export default function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\(\/[^)\s]*\)|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
        if (link) {
          return (
            <Link key={i} href={link[2]} className="font-medium text-accent underline">
              {link[1]}
            </Link>
          );
        }
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        return bold ? <strong key={i}>{bold[1]}</strong> : part;
      })}
    </>
  );
}
