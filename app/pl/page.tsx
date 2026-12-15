import { notFound } from "next/navigation";
import CountryLanding from "@/components/CountryLanding";
import { internationalEnabled } from "@/lib/features";

export const metadata = {
  title: "Zdjęcie paszportowe w domu dla Polaków w Holandii",
  description: "Zrób zdjęcie telefonem, my sprawdzimy je pod kątem polskich wymagań, wydrukujemy i wyślemy na adres w Holandii. Płacisz po sprawdzeniu.",
  alternates: { canonical: "/pl" },
};

export default function PolandPage() {
  if (!internationalEnabled()) notFound();
  return <CountryLanding lang="pl" country="PL" />;
}
