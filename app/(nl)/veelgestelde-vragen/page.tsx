import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";
import { alternatesFor } from "@/lib/i18n/seo";

export const metadata = {
  title: "Veelgestelde vragen",
  description: "Antwoorden over zelf een pasfoto maken, de controle, bezorging, garantie en privacy.",
  ...alternatesFor("nl", "veelgestelde-vragen"),
};

export default function FaqPage() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-6 py-16">
        <p className="eyebrow">Hulp</p>
        <h1 className="mt-2 text-4xl font-bold">Veelgestelde vragen</h1>
        <p className="mt-3 text-lg text-slate-600">Zoek je antwoord of blader door de onderwerpen.</p>
        <div className="mt-8">
          <Faq withSchema searchable />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
