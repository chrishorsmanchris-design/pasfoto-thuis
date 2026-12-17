import Prose from "@/components/Prose";
import { BRAND } from "@/lib/brand";
import { alternatesFor } from "@/lib/i18n/seo";

export const metadata = {
  title: "Afkeurgarantie pasfoto",
  description: "Keurt de gemeente je pasfoto af? Mail ons binnen 30 dagen na levering en je krijgt gratis een nieuwe set. Zo werkt het.",
  ...alternatesFor("nl", "garantie"),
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
      </ul>
      <h2>Wanneer geldt de garantie niet?</h2>
      <ul>
        <li>Als de foto wordt gebruikt voor een document waarvoor hij niet geschikt is, zoals online rijbewijs verlengen of een IND-aanvraag.</li>
        <li>Als de foto bij de aanvraag ouder is dan 6 maanden.</li>
        <li>Als de foto beschadigd of zelf bijgeknipt buiten de snijtekens is.</li>
      </ul>
    </Prose>
  );
}
