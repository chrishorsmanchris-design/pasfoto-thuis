import { BRAND, COMPANY } from "@/lib/brand";
import { PACKAGES } from "@/lib/packages";
import { abs, SITE_URL } from "@/lib/site";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Organisatie en website, op elke pagina. Alleen feiten die ook op de site staan. */
export const siteSchema = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: BRAND.name,
    url: SITE_URL,
    description: BRAND.tagline,
    legalName: COMPANY.legalName,
    vatID: COMPANY.vatId,
    iso6523Code: `0190:${COMPANY.kvk}`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: BRAND.email,
      areaServed: ["NL", "BE", "DE"],
      availableLanguage: "nl",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BRAND.name,
    inLanguage: "nl-NL",
    publisher: { "@id": ORGANIZATION_ID },
  },
];

/** Product met één Offer per pakket. Prijzen komen uit lib/packages.ts, zodat ze nooit afwijken van de site. */
export function productSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Pasfoto's thuis gemaakt, geprint en bezorgd",
    description:
      "Pasfoto's van 35 x 45 mm voor paspoort en ID-kaart, gemaakt van je eigen foto, bijgesneden, afgedrukt op glad fotopapier en bezorgd.",
    image: abs("/images/hero-controle.jpg"),
    brand: { "@type": "Brand", name: BRAND.name },
    offers: PACKAGES.map((p) => ({
      "@type": "Offer",
      name: `${p.name}: ${p.description}`,
      url: abs("/#prijzen"),
      price: (p.priceCents / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      seller: { "@id": ORGANIZATION_ID },
      // Pasfoto's zijn op maat gemaakt, dus geen herroepingsrecht (zie /voorwaarden). Bij afkeuring door de gemeente geldt de afkeurgarantie (/garantie).
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "NL",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
        merchantReturnLink: abs("/voorwaarden"),
      },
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
