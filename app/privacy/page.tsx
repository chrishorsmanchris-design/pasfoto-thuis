import { BRAND } from "@/lib/brand";
import { RETENTION } from "@/lib/retention";

export const metadata = {
  title: "Privacyverklaring",
  description: "Welke gegevens we gebruiken om je pasfoto te maken, hoe lang we ze bewaren en wie ze nog meer ontvangt.",
};

/**
 * CONCEPT: laat dit controleren voordat de site live gaat.
 * De bewaartermijnen komen uit lib/retention.ts, zodat tekst en opschoning niet uit elkaar lopen.
 */
export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-6 py-12 text-slate-700">
      <h1 className="text-3xl font-bold text-ink">Privacyverklaring (concept)</h1>
      <p>
        {BRAND.name} maakt pasfoto&apos;s van de foto die je uploadt of met je camera maakt. Hieronder staat welke
        gegevens we daarvoor gebruiken, waarom, hoe lang we ze bewaren en wie ze nog meer ontvangt. We bewaren zo min
        mogelijk.
      </p>

      <h2 className="text-xl font-semibold text-ink">Welke gegevens</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>
          <strong>Je foto.</strong> Het origineel gebruiken we alleen om de pasfoto te maken en bewaren we niet. We
          bewaren de bijgesneden pasfoto en het printvel. Ook de uitslag van de automatische controle hoort bij je foto
          (bijvoorbeeld of je een bril draagt of je hoofd bedekt is) en wordt samen met de foto gewist.
        </li>
        <li>Bij een bestelling: naam, adres, e-mailadres en het bedrag. Je betaalgegevens gaan rechtstreeks naar Mollie; wij zien je rekening- of kaartnummer niet.</li>
        <li>Als je ons mailt: je e-mailadres, naam en wat je schrijft.</li>
        <li>Anonieme bezoekcijfers en een paar stappen in de bestelflow (zoals &quot;camera geopend&quot; of &quot;bestelling betaald&quot;), via Vercel Web Analytics. Zonder cookies, zonder je foto of adresgegevens en zonder je te volgen over andere sites.</li>
        <li>In je eigen browser onthouden we welke foto&apos;s in je winkelmand zitten. Dat is functioneel en wordt niet naar ons gestuurd.</li>
      </ul>

      <h2 className="text-xl font-semibold text-ink">Waarvoor en op welke grondslag</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Je foto controleren, bijsnijden en printen: op basis van je uitdrukkelijke toestemming. Die kun je altijd intrekken door ons te mailen; dan wissen we je foto direct.</li>
        <li>Je bestelling afhandelen en verzenden: omdat dat nodig is voor de overeenkomst.</li>
        <li>Bedrag, btw en betaalgegevens bewaren: omdat de belasting- en boekhoudwetgeving dat verplicht.</li>
        <li>Je vragen beantwoorden: ons gerechtvaardigd belang om goede klantenservice te bieden.</li>
      </ul>
      <p>
        We gebruiken foto&apos;s nooit voor marketing of om AI-modellen te trainen. De gezichtsherkenning voor de
        live-begeleiding draait in je eigen browser. Upload alleen een foto van jezelf of van iemand voor wie je
        toestemming hebt; voor kinderen jonger dan 16 jaar geeft een ouder of voogd die toestemming.
      </p>

      <h2 className="text-xl font-semibold text-ink">Bewaartermijnen</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Origineel van je foto: niet bewaard.</li>
        <li>Foto zonder bestelling: binnen {RETENTION.unpaidPhotoHours} uur verwijderd.</li>
        <li>
          Pasfoto en printvel bij een bestelling: {RETENTION.photoDaysAfterShipped} dagen na verzending verwijderd. Zo
          lang kunnen we een zending die niet aankomt of een printfout gratis opnieuw sturen. Voor een nieuwe set na
          afkeuring door de gemeente maak je een nieuwe foto.
        </li>
        <li>Naam en adres bij een bestelling: {RETENTION.addressDaysAfterShipped} dagen na verzending gewist.</li>
        <li>E-mailadres bij een bestelling: {RETENTION.emailDaysAfterShipped} dagen na verzending gewist.</li>
        <li>
          Niet betaalde of afgebroken bestelling: naam, adres en e-mail na {RETENTION.closedOrderDays} dagen gewist
          ({RETENTION.openOrderDays} dagen als de betaling nog open stond).
        </li>
        <li>
          Bedrag, btw, land, postcode, datums en betaalnummer: {RETENTION.taxYears} jaar, zonder naam, straat of
          e-mailadres (wettelijke bewaarplicht).
        </li>
        <li>Mails aan onze klantenservice en de bijbehorende notities: {RETENTION.ticketMonths} maanden na het laatste bericht.</li>
      </ul>

      <h2 className="text-xl font-semibold text-ink">Wie ontvangt gegevens (verwerkers)</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Supabase: opslag van bestellingen en foto&apos;s (database in Londen, Verenigd Koninkrijk; daarvoor geldt een adequaatheidsbesluit van de Europese Commissie).</li>
        <li>Vercel: hosting van de website.</li>
        <li>Anthropic (VS): automatische controle van je bijgesneden foto, en het opstellen van antwoorden op klantmail.</li>
        <li>Mollie: betalingen.</li>
        <li>Drukkers en bezorgers (Print API, Prodigi, Profotonet en eventuele andere drukkerijen, PostNL): je naam, adres, e-mailadres en het printvel, om te drukken en te bezorgen.</li>
        <li>Zoho (ZeptoMail en Zoho Mail) en Postmark: het versturen en ontvangen van e-mail.</li>
        <li>Telegram en ntfy: interne meldingen voor de beheerder, alleen met bestel- of ticketnummers, zonder namen of mailtekst.</li>
        <li>Google: als je een review achterlaat op ons Google-bedrijfsprofiel.</li>
      </ul>
      <p>
        Waar een verwerker buiten de Europese Economische Ruimte zit (zoals Anthropic en mogelijk de drukkers), is de
        doorgifte beschermd met de standaardcontractbepalingen van de Europese Commissie of het EU-VS Data Privacy
        Framework. Met onze verwerkers zijn verwerkersovereenkomsten gesloten of in voorbereiding.
      </p>

      <h2 className="text-xl font-semibold text-ink">Je rechten</h2>
      <p>
        Je kunt je foto en gegevens altijd eerder laten verwijderen, en inzage, correctie, beperking of overdracht
        vragen via{" "}
        <a className="underline" href={`mailto:${BRAND.email}`}>
          {BRAND.email}
        </a>
        . We antwoorden binnen een maand. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens.
      </p>
    </article>
  );
}
