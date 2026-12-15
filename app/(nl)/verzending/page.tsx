import Prose from "@/components/Prose";
import { alternatesFor } from "@/lib/i18n/seo";

export const metadata = {
  title: "Verzending en levertijd",
  description: "Gratis verzending in Nederland, meestal binnen 2 tot 3 werkdagen in je brievenbus. Ook naar België en Duitsland.",
  ...alternatesFor("nl", "verzending"),
};

export default function VerzendingPage() {
  return (
    <Prose>
      <h1>Verzending en levertijd</h1>
      <p>Verzending is gratis. We geven je bestelling binnen 1 werkdag na betaling door aan onze drukker.</p>
      <ul>
        <li>Nederland: meestal binnen 2 tot 3 werkdagen in je brievenbus.</li>
        <li>België en Duitsland: meestal binnen 3 tot 6 werkdagen.</li>
      </ul>
      <p>
        Je pasfoto&apos;s worden verstuurd in een stevige envelop die door de brievenbus past. Na verzending krijg je een
        e-mail.
      </p>
      <p>Is je bestelling na 7 werkdagen niet binnen? Neem contact met ons op, dan sturen we een nieuwe set.</p>
    </Prose>
  );
}
