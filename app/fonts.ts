import { Inter } from "next/font/google";

/** Eén lettertype voor alle talen, zodat beide root layouts dezelfde CSS-variabele gebruiken. */
export const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
