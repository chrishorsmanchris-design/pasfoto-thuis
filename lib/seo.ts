import { BRAND, COMPANY } from "@/lib/brand";
import { PACKAGES } from "@/lib/packages";
import { abs, SITE_URL } from "@/lib/site";
import { HREFLANG, LOCALE_TAG, href, type Locale } from "@/lib/i18n/config";
import { ui } from "@/lib/i18n/ui";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Organisatie en website, op elke pagina, in de taal van de pagina. Alleen feiten die ook op de site staan. */
export function siteSchemaFor(locale: Locale = "nl") {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: BRAND.name,
      url: SITE_URL,
      description: ui(locale).chrome.tagline,
      legalName: COMPANY.legalName,
      vatID: COMPANY.vatId,
      iso6523Code: `0190:${COMPANY.kvk}`,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: BRAND.email,
        areaServed: ["NL", "BE", "DE"],
        availableLanguage: locale === "nl" ? "nl" : [HREFLANG[locale], "nl", "en"],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BRAND.name,
      inLanguage: LOCALE_TAG[locale],
      publisher: { "@id": ORGANIZATION_ID },
    },
  ];
}

export const siteSchema = siteSchemaFor("nl");

/** Product met één Offer per pakket. Prijzen komen uit lib/packages.ts, zodat ze nooit afwijken van de site. */
export function productSchema(
  locale: Locale = "nl",
  text: { name: string; description: string; offer: (id: string) => string } = {
    name: "Pasfoto's thuis gemaakt, geprint en bezorgd",
    description:
      "Pasfoto's van 35 x 45 mm voor paspoort en ID-kaart, gemaakt van je eigen foto, bijgesneden, afgedrukt op glad fotopapier en bezorgd.",
    offer: (id) => PACKAGES.find((p) => p.id === id)!.name + ": " + PACKAGES.find((p) => p.id === id)!.description,
  },
) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: text.name,
    description: text.description,
    image: abs("/images/hero-controle.jpg"),
    brand: { "@type": "Brand", name: BRAND.name },
    offers: PACKAGES.map((p) => ({
      "@type": "Offer",
      name: text.offer(p.id),
      url: abs(href(locale, "home", "#prijzen")),
      price: (p.priceCents / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      seller: { "@id": ORGANIZATION_ID },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "EUR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "NL" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 3, unitCode: "DAY" },
        },
      },
    })),
  };
}
