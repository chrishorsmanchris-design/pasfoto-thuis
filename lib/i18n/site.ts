import type { Lang } from "./config";
import type { SiteContent } from "./site-types";
import { pl } from "./site/pl";
import { it } from "./site/it";
import { de } from "./site/de";
import { da } from "./site/da";

const SITE: Record<Lang, SiteContent> = { pl, it, de, da };

/** Paginateksten van een anderstalige site. */
export const site = (lang: Lang): SiteContent => SITE[lang];
