import type { Locale } from "./config";
import { isLang } from "./config";

/** Foutmeldingen van de API's die de klant te zien krijgt, per taal. De sleutel `crop*` hoort bij CropError. */
export interface ApiText {
  unsupportedCountry: string;
  consent: string;
  upload: string;
  noFace: string;
  cropUnreadable: string;
  cropTooClose: string;
  cropLowRes: string;
  orderCheck: string;
  orderNoShip: string;
  orderPostcode: string;
  orderPackage: (pkg: string, max: number) => string;
  orderPhotos: string;
  orderStart: string;
}

const API: Record<Locale, ApiText> = {
  nl: {
    unsupportedCountry: "Dit land ondersteunen we nog niet.",
    consent: "Toestemming voor het verwerken van je foto is nodig.",
    upload: "Upload een foto (jpg of png, max. 12 MB).",
    noFace: "Geen gezicht gevonden. Probeer het opnieuw.",
    cropUnreadable: "Onleesbare foto",
    cropTooClose: "Je staat te dichtbij of niet in het midden. Ga iets verder van de camera af.",
    cropLowRes: "De foto heeft te weinig pixels. Ga dichter bij de camera staan of gebruik de achtercamera.",
    orderCheck: "Controleer je gegevens.",
    orderNoShip: "We bezorgen nog niet in dit land.",
    orderPostcode: "Ongeldige postcode voor dit land.",
    orderPackage: (pkg, max) => `Pakket ${pkg} is voor maximaal ${max} persoon/personen.`,
    orderPhotos: "Een of meer foto's zijn niet (meer) goedgekeurd. Maak ze opnieuw.",
    orderStart: "We kunnen de betaling nu niet starten. Probeer het over een paar minuten opnieuw, of mail ons als het blijft mislukken.",
  },
  pl: {
    unsupportedCountry: "Ten kraj nie jest jeszcze obsługiwany.",
    consent: "Potrzebna jest zgoda na przetwarzanie zdjęcia.",
    upload: "Wgraj zdjęcie (jpg lub png, maks. 12 MB).",
    noFace: "Nie znaleziono twarzy. Spróbuj ponownie.",
    cropUnreadable: "Nie można odczytać zdjęcia",
    cropTooClose: "Stoisz za blisko albo nie na środku. Odsuń się trochę od aparatu.",
    cropLowRes: "Zdjęcie ma za mało pikseli. Podejdź bliżej aparatu albo użyj tylnego aparatu.",
    orderCheck: "Sprawdź swoje dane.",
    orderNoShip: "Nie dostarczamy jeszcze do tego kraju.",
    orderPostcode: "Nieprawidłowy kod pocztowy dla tego kraju.",
    orderPackage: (pkg, max) => `Pakiet ${pkg} jest dla maksymalnie ${max} os.`,
    orderPhotos: "Jedno lub więcej zdjęć nie jest (już) zatwierdzone. Zrób je ponownie.",
    orderStart: "Nie możemy teraz rozpocząć płatności. Spróbuj za kilka minut albo napisz do nas, jeśli problem się powtarza.",
  },
  it: {
    unsupportedCountry: "Questo Paese non è ancora supportato.",
    consent: "È necessario il consenso al trattamento della foto.",
    upload: "Carica una foto (jpg o png, max. 12 MB).",
    noFace: "Nessun viso trovato. Riprova.",
    cropUnreadable: "Foto illeggibile",
    cropTooClose: "Sei troppo vicino o non al centro. Allontanati un po' dalla fotocamera.",
    cropLowRes: "La foto ha troppo pochi pixel. Avvicinati alla fotocamera oppure usa la fotocamera posteriore.",
    orderCheck: "Controlla i tuoi dati.",
    orderNoShip: "Non consegniamo ancora in questo Paese.",
    orderPostcode: "CAP non valido per questo Paese.",
    orderPackage: (pkg, max) => `Il pacchetto ${pkg} è per al massimo ${max} persona/e.`,
    orderPhotos: "Una o più foto non sono (più) approvate. Scattale di nuovo.",
    orderStart: "Al momento non possiamo avviare il pagamento. Riprova tra qualche minuto, oppure scrivici se il problema continua.",
  },
  de: {
    unsupportedCountry: "Dieses Land unterstützen wir noch nicht.",
    consent: "Die Einwilligung zur Verarbeitung deines Fotos ist nötig.",
    upload: "Lade ein Foto hoch (jpg oder png, max. 12 MB).",
    noFace: "Kein Gesicht gefunden. Versuch es noch einmal.",
    cropUnreadable: "Foto nicht lesbar",
    cropTooClose: "Du stehst zu nah oder nicht in der Mitte. Geh etwas weiter von der Kamera weg.",
    cropLowRes: "Das Foto hat zu wenige Pixel. Geh näher an die Kamera oder nimm die Rückkamera.",
    orderCheck: "Prüfe deine Angaben.",
    orderNoShip: "In dieses Land liefern wir noch nicht.",
    orderPostcode: "Ungültige Postleitzahl für dieses Land.",
    orderPackage: (pkg, max) => `Das Paket ${pkg} gilt für höchstens ${max} Person(en).`,
    orderPhotos: "Ein oder mehrere Fotos sind nicht (mehr) freigegeben. Mach sie noch einmal.",
    orderStart: "Wir können die Zahlung gerade nicht starten. Versuch es in ein paar Minuten noch einmal oder schreib uns, falls es weiter nicht klappt.",
  },
  da: {
    unsupportedCountry: "Vi understøtter ikke dette land endnu.",
    consent: "Samtykke til behandling af dit foto er nødvendigt.",
    upload: "Upload et foto (jpg eller png, maks. 12 MB).",
    noFace: "Intet ansigt fundet. Prøv igen.",
    cropUnreadable: "Fotoet kan ikke læses",
    cropTooClose: "Du står for tæt på eller ikke i midten. Gå lidt længere væk fra kameraet.",
    cropLowRes: "Fotoet har for få pixels. Gå tættere på kameraet, eller brug bagkameraet.",
    orderCheck: "Tjek dine oplysninger.",
    orderNoShip: "Vi leverer endnu ikke til dette land.",
    orderPostcode: "Ugyldigt postnummer for dette land.",
    orderPackage: (pkg, max) => `Pakken ${pkg} er til højst ${max} person(er).`,
    orderPhotos: "Et eller flere fotos er ikke (længere) godkendt. Tag dem igen.",
    orderStart: "Vi kan ikke starte betalingen lige nu. Prøv igen om et par minutter, eller skriv til os, hvis det bliver ved.",
  },
};

/** Leest een taalcode uit een formulier of JSON-body; onbekend betekent Nederlands. */
export const parseLocale = (v: unknown): Locale => (typeof v === "string" && (v === "nl" || isLang(v)) ? (v as Locale) : "nl");

export const apiText = (locale: Locale = "nl"): ApiText => API[locale];
