import { notFound } from "next/navigation";
import CountryLanding from "@/components/CountryLanding";
import { internationalEnabled } from "@/lib/features";

export const metadata = {
  title: "Fototessera per il passaporto fatta a casa, per italiani nei Paesi Bassi",
  description: "Scatta la foto con il telefono, la controlliamo secondo i requisiti italiani, la stampiamo e la spediamo nei Paesi Bassi. Paghi dopo il controllo.",
  alternates: { canonical: "/it" },
};

export default function ItalyPage() {
  if (!internationalEnabled()) notFound();
  return <CountryLanding lang="it" country="IT" />;
}
