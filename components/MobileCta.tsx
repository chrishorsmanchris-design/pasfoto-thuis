import Link from "next/link";

/** Vaste knop onderin op mobiel, zodat de belangrijkste actie altijd binnen bereik is. */
export default function MobileCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur md:hidden">
      <Link href="/maken" className="btn-primary w-full justify-center">
        Maak je pasfoto · gratis proberen
      </Link>
    </div>
  );
}
