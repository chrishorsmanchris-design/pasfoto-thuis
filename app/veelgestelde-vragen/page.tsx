import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";

export const metadata = {
  title: "Veelgestelde vragen",
  description: "Antwoorden over zelf een pasfoto maken, de controle, bezorging, garantie en privacy.",
};

export default function FaqPage() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold">Veelgestelde vragen</h1>
        <div className="mt-8">
          <Faq withSchema searchable />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
