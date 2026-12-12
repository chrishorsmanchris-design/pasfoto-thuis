/**
 * Feature-flags. Standaard uit; zet de variabele op "on" (en herbouw) om een functie terug te zetten.
 * NEXT_PUBLIC_ zodat de waarde ook in de browser beschikbaar is (wordt bij het bouwen ingevuld).
 */
const on = (v: string | undefined) => /^(on|true|1|aan)$/i.test(v ?? "");

/** Optie "Achtergrond wit maken" in de fotomaker. Uit: foto wordt alleen bijgesneden, nooit bewerkt. */
export const whitenOptionEnabled = () => on(process.env.NEXT_PUBLIC_WHITEN_OPTION);
