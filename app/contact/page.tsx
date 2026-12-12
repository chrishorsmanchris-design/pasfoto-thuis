import Prose from "@/components/Prose";
import { BRAND } from "@/lib/brand";

export const metadata = {
  title: "Contact",
  description: "Vragen over je bestelling, je pasfoto of de garantie? Mail ons, we reageren op werkdagen binnen 1 werkdag.",
};

export default function ContactPage() {
  return (
    <Prose>
      <h1>Contact</h1>
      <p>
        Vragen over je bestelling, je foto of de garantie? Mail ons op <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.
        We reageren op werkdagen binnen 1 werkdag.
      </p>
      <h2>Handig om mee te sturen</h2>
      <ul>
        <li>Je bestelnummer (staat in je bevestigingsmail).</li>
        <li>Bij afkeur door de gemeente: wat de medewerker als reden gaf.</li>
      </ul>
      {/* TODO: bedrijfsgegevens (KvK, btw-nummer, adres) toevoegen; verplicht voor een webwinkel. */}
    </Prose>
  );
}
