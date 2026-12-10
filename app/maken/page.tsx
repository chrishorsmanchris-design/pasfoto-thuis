import PhotoMaker from "@/components/PhotoMaker";

export const metadata = { title: "Pasfoto maken" };

export default function MakenPage() {
  return (
    <section className="px-6 py-12 sm:py-16">
      <PhotoMaker />
    </section>
  );
}
