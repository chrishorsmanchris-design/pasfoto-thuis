import type { UiMessages } from "./types";
import type { Locale } from "./config";
import { nl } from "./ui/nl";
import { pl } from "./ui/pl";
import { it } from "./ui/it";
import { de } from "./ui/de";
import { da } from "./ui/da";

const UI: Record<Locale, UiMessages> = { nl, pl, it, de, da };

/** Teksten van de gedeelde schermen in de gevraagde taal. */
export const ui = (locale: Locale = "nl"): UiMessages => UI[locale];
