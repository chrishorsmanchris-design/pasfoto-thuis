/** Publieke basis-URL van de site. Zonder NEXT_PUBLIC_BASE_URL valt productie terug op het echte domein. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL ??
  (process.env.NODE_ENV === "production" ? "https://idphotolab.nl" : "http://localhost:3000")
).replace(/\/$/, "");

export const abs = (path: string) => `${SITE_URL}${path}`;
