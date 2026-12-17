import { Suspense } from "react";
import PhotoMaker from "@/components/PhotoMaker";
import { alternatesFor } from "@/lib/i18n/seo";

export const metadata = {
  title: "Pasfoto maken met je telefoon",
  description:
    "Maak je pasfoto met je telefoon of laptop. Je krijgt meteen een gratis check op de eisen voor paspoort en ID-kaart en je betaalt pas als hij klopt.",
  ...alternatesFor("nl", "maken"),
};

export default function MakenPage({ searchParams }: { searchParams: Promise<{ land?: string }> }) {
  return (
    <section className="px-6 py-12 sm:py-16">
      <Suspense fallback={<PhotoMaker />}>
        <Maker searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

/** Leest ?land=PL|IT (vanaf de landingspagina's) en zet het in de fotomaker voorgeselecteerd. */
async function Maker({ searchParams }: { searchParams: Promise<{ land?: string }> }) {
  const { land } = await searchParams;
  return <PhotoMaker initialCountry={land?.toUpperCase()} />;
}
