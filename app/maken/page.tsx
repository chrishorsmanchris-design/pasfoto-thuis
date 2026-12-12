import PhotoMaker from "@/components/PhotoMaker";

export const metadata = {
  title: "Pasfoto maken met je telefoon",
  description:
    "Maak je pasfoto met je telefoon of laptop. Je krijgt meteen een gratis check op de eisen voor paspoort en ID-kaart en je betaalt pas als hij klopt.",
};

export default function MakenPage() {
  return (
    <section className="px-6 py-12 sm:py-16">
      <PhotoMaker />
    </section>
  );
}
