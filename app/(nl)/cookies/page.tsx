import Prose from "@/components/Prose";
import { alternatesFor } from "@/lib/i18n/seo";

export const metadata = {
  title: "Cookies",
  description: "Deze site gebruikt geen tracking- of advertentiecookies. We bewaren alleen in je browser welke foto's je wilt bestellen.",
  ...alternatesFor("nl", "cookies"),
};

export default function CookiesPage() {
  return (
    <Prose>
      <h1>Cookies</h1>
      <p>
        Deze site gebruikt geen tracking- of advertentiecookies. We bewaren alleen in je eigen browser welke goedgekeurde
        foto&apos;s je wilt bestellen, zodat je ze niet kwijtraakt. Dat wordt gewist na je bestelling.
      </p>
      {/* Bij het toevoegen van Google Ads of analytics: cookiebanner met toestemming toevoegen. */}
    </Prose>
  );
}
