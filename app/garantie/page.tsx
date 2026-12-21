import Prose from "@/components/Prose";
import { BRAND } from "@/lib/brand";

export const metadata = {
  title: "Afkeurgarantie pasfoto",
  description: "Keurt de gemeente je pasfoto af? Mail ons binnen 30 dagen na levering en je krijgt gratis een nieuwe set. Zo werkt het.",
};

export default function GarantiePage() {
  return (
    <Prose>
      <h1>Afkeurgarantie</h1>
      <p>
        Keurt de gemeente je pasfoto af, dan krijg je gratis een nieuwe set. Zo werkt het:
      </p>
      <ul>
        <li>Mail ons binnen 30 dagen na levering op <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>, met je bestelnummer en de reden van afkeur.</li>
        <li>Maak een nieuwe foto via onze site; je krijgt een link waarmee je niet opnieuw betaalt.</li>
        <li>Wij printen en versturen de nieuwe set zonder kosten.</li>
        <li>Omdat we je foto uit privacyoverwegingen maar 14 dagen na verzending bewaren, maak je voor een nieuwe set altijd een nieuwe foto.</li>
      </ul>
      <p>
        <a
          href={`mailto:${BRAND.email}?subject=${encodeURIComponent("Afkeurgarantie")}&body=${encodeURIComponent("Bestelnummer:\nReden van afkeur door de gemeente:\n")}`}
          className="btn-primary no-underline"
        >
          Mail ons over een afgekeurde foto
        </a>
      </p>
      <h2>Wanneer geldt de garantie niet?</h2>
      <ul>
        <li>Als de foto wordt gebruikt voor een document waarvoor hij niet geschikt is, zoals online rijbewijs verlengen of een IND-aanvraag.</li>
        <li>Als de foto bij de aanvraag ouder is dan 6 maanden.</li>
        <li>Als de foto beschadigd of zelf bijgeknipt buiten de snijtekens is.</li>
      </ul>
    </Prose>
  );
}
