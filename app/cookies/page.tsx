import Prose from "@/components/Prose";

export const metadata = {
  title: "Cookies",
  description: "Deze site gebruikt geen tracking- of advertentiecookies. We bewaren alleen in je browser welke foto's je wilt bestellen.",
};

export default function CookiesPage() {
  return (
    <Prose>
      <h1>Cookies</h1>
      <p>
        Deze site gebruikt geen tracking- of advertentiecookies. We bewaren alleen in je eigen browser welke goedgekeurde
        foto&apos;s je wilt bestellen, zodat je ze niet kwijtraakt. Dat wordt gewist na je bestelling.
      </p>
      <p>
        Om te zien welke onderdelen van de site werken, tellen we anonieme bezoeken en een paar stappen (bijvoorbeeld
        &quot;camera geopend&quot; of &quot;bestelling betaald&quot;) met Vercel Web Analytics. Daarbij worden geen cookies
        geplaatst, geen persoonsgegevens vastgelegd en geen gegevens gebruikt om je over sites heen te volgen.
      </p>
      {/* Bij het toevoegen van Google Ads of tracking met cookies: cookiebanner met toestemming toevoegen. */}
    </Prose>
  );
}
