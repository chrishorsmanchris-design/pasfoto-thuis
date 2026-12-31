"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics";
import { analyseImage, analyseVideoFrame, getLandmarker, hint, lightHint, type Geometry } from "@/lib/face";
import { addPhotoId } from "@/lib/cart";
import { whitenBackground } from "@/lib/background";
import { internationalEnabled, whitenOptionEnabled } from "@/lib/features";
import { ACTIVE_COUNTRY, COUNTRIES, selectableCountries, type CountrySpec } from "@/lib/countries";
import CheckScan from "@/components/check/CheckScan";
import CheckResult, { type CheckPart as ResultPart } from "@/components/check/CheckResult";

type CheckPart = { oordeel: "ok" | "fout" | "twijfel"; toelichting: string };
type Result = {
  id: string;
  approved: boolean;
  correction?: { notice: string } | null;
  preview: string;
  check: Record<string, CheckPart> & { advies_voor_klant: string };
};

type Facing = "user" | "environment";
type Stage = "start" | "camera" | "busy" | "result";

export default function PhotoMaker({
  initialCountry,
  headingAs: Heading = "h1",
}: {
  initialCountry?: string;
  /** De laadvariant gebruikt "p", zodat de pagina maar één h1 in de HTML heeft. */
  headingAs?: "h1" | "p";
}) {
  const router = useRouter();
  const countries = selectableCountries(internationalEnabled());
  const [country, setCountry] = useState<CountrySpec["code"]>(
    countries.includes(initialCountry as CountrySpec["code"]) ? (initialCountry as CountrySpec["code"]) : ACTIVE_COUNTRY,
  );
  const photoSize = COUNTRIES[country].photoMm.value;
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [consent, setConsent] = useState(false);
  const [stage, setStage] = useState<Stage>("start");
  const [liveHint, setLiveHint] = useState<string | null>("Camera starten...");
  const [error, setError] = useState<string | null>(null);
  const [cameraProblem, setCameraProblem] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [opening, setOpening] = useState(false);
  const [model, setModel] = useState<"loading" | "ready" | "failed">("loading");
  const [modelTry, setModelTry] = useState(0);
  const [slow, setSlow] = useState(false);
  const [lightWarn, setLightWarn] = useState<string | null>(null);
  const [facing, setFacing] = useState<Facing>("user");
  const [canSwitch, setCanSwitch] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [whiten, setWhiten] = useState(false);
  const [edited, setEdited] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  // Toon de eigen foto tijdens de controle; ruim de tijdelijke URL weer op.
  const showLocal = useCallback((blob: Blob) => {
    setPhotoUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(blob);
    });
  }, []);
  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  // Laad het gezichtsmodel alvast, zodat het klaarstaat als iemand de camera opent.
  useEffect(() => {
    let alive = true;
    getLandmarker().then(
      () => alive && setModel("ready"),
      () => alive && setModel("failed"),
    );
    return () => {
      alive = false;
    };
  }, [modelTry]);

  const problem = cameraProblem ?? (stage === "camera" && model === "failed" ? "De gezichtscontrole kon niet worden geladen. Controleer je internetverbinding en probeer opnieuw." : null);
  const hintText = model === "loading" ? "Gezichtscontrole laden..." : model === "failed" ? "Gezichtscontrole niet beschikbaar" : liveHint;

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  // Live begeleiding: analyseer ongeveer 5 frames per seconde zodra camera en model klaar zijn.
  useEffect(() => {
    if (stage !== "camera") return;
    if (model === "failed") return;
    if (model === "loading") {
      const t = setTimeout(() => setSlow(true), 6000);
      return () => clearTimeout(t);
    }
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = Date.now();
    let failures = 0;
    const giveUp = (message: string) => {
      stop = true;
      setCameraProblem(message);
    };
    const loop = async () => {
      const video = videoRef.current;
      if (stop || !video) return;
      if (video.paused && video.srcObject) video.play().catch(() => {});
      if (video.readyState >= 2 && video.videoWidth > 0) {
        try {
          const analysis = await analyseVideoFrame(video);
          const next = hint(analysis);
          if (!stop) setLightWarn(lightHint(video));
          if (!stop) {
            failures = 0;
            setLiveHint(next);
          }
        } catch {
          failures++;
          if (failures >= 5) giveUp("De gezichtscontrole werkt niet in deze browser. Probeer opnieuw of gebruik een andere browser.");
        }
      } else if (Date.now() - startedAt > 10000) {
        giveUp("De camera geeft geen beeld. Sluit andere apps die de camera gebruiken, of upload een foto.");
      }
      if (!stop) timer = setTimeout(loop, 200);
    };
    loop();
    return () => {
      stop = true;
      if (timer) clearTimeout(timer);
    };
  }, [stage, model]);

  /**
   * Vraagt een stream op voor voor- of achtercamera. We gebruiken "ideal" (niet "exact"), zodat een toestel met
   * maar één camera niet faalt. Klopt het resultaat niet (sommige Android- en iOS-toestellen negeren facingMode),
   * dan kiezen we de camera op naam uit enumerateDevices(), dat na toestemming labels bevat.
   */
  async function getStream(want: Facing): Promise<MediaStream> {
    const base = { width: { ideal: 1280 }, height: { ideal: 960 } };
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: want }, ...base }, audio: false });
    } catch (e) {
      // Sommige toestellen weigeren de gewenste resolutie: probeer het zonder voorkeuren.
      if (e instanceof DOMException && (e.name === "OverconstrainedError" || e.name === "TypeError")) {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } else throw e;
    }
    const track = stream.getVideoTracks()[0];
    const got = track?.getSettings().facingMode;
    if (got && got !== want) {
      try {
        const devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput");
        const back = /back|rear|achter|environment/i;
        const match = devices.find((d) => (want === "environment" ? back.test(d.label) : !back.test(d.label)) && d.deviceId !== track.getSettings().deviceId);
        if (match) {
          stream.getTracks().forEach((t) => t.stop());
          stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: match.deviceId }, ...base }, audio: false });
        }
      } catch {
        /* houd de camera die we al hebben */
      }
    }
    // Waar ondersteund (Chrome op Android): automatische belichting en witbalans aan laten staan.
    // Dit stelt alleen de camera in; de foto zelf wordt niet bewerkt.
    try {
      const caps = (stream.getVideoTracks()[0]?.getCapabilities?.() ?? {}) as Record<string, unknown>;
      const advanced: Record<string, string>[] = [];
      if (Array.isArray(caps.exposureMode) && caps.exposureMode.includes("continuous")) advanced.push({ exposureMode: "continuous" });
      if (Array.isArray(caps.whiteBalanceMode) && caps.whiteBalanceMode.includes("continuous")) advanced.push({ whiteBalanceMode: "continuous" });
      if (advanced.length) await stream.getVideoTracks()[0].applyConstraints({ advanced } as MediaTrackConstraints);
    } catch {
      /* niet ondersteund */
    }
    const actual = stream.getVideoTracks()[0]?.getSettings().facingMode;
    setFacing(actual === "environment" || actual === "user" ? actual : want);
    return stream;
  }

  async function refreshCanSwitch() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      setCanSwitch(devices.filter((d) => d.kind === "videoinput").length > 1);
    } catch {
      setCanSwitch(false);
    }
  }

  async function openCamera() {
    if (opening) return;
    track("camera_geopend");
    setError(null);
    setCameraProblem(null);
    setLiveHint("Camera starten...");
    setSlow(false);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Deze browser of verbinding staat camera-gebruik niet toe. Upload een foto, of open de pagina in Chrome, Safari of Firefox via https.");
      return;
    }
    setOpening(true);
    try {
      streamRef.current = await getStream("user");
      setStage("camera");
      void refreshCanSwitch();
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      setError(
        name === "NotAllowedError" || name === "SecurityError"
          ? "De camera is geblokkeerd. Geef toestemming via het camera-icoon in de adresbalk en probeer opnieuw, of upload een foto."
          : name === "NotFoundError"
            ? "We vinden geen camera op dit apparaat. Upload een foto."
            : name === "NotReadableError"
              ? "De camera wordt al door een andere app gebruikt. Sluit die app en probeer opnieuw, of upload een foto."
              : "We kunnen de camera niet starten. Controleer de toestemming in je browser of upload een foto.",
      );
    } finally {
      setOpening(false);
    }
  }

  /** Wisselt tussen voor- en achtercamera in de live preview. */
  async function switchCamera() {
    if (switching) return;
    const next: Facing = facing === "user" ? "environment" : "user";
    setSwitching(true);
    setLiveHint("Camera wisselen...");
    // iOS Safari levert vaak geen tweede stream zolang de eerste nog loopt: eerst stoppen.
    stopCamera();
    const video = videoRef.current;
    if (video) video.srcObject = null;
    try {
      const stream = await getStream(next);
      streamRef.current = stream;
      if (video) {
        video.srcObject = stream;
        video.play().catch(() => {});
      }
    } catch {
      // Wisselen mislukt: ga terug naar de vorige camera.
      try {
        const stream = await getStream(facing);
        streamRef.current = stream;
        if (video) {
          video.srcObject = stream;
          video.play().catch(() => {});
        }
        setCameraProblem("Wisselen van camera lukte niet op dit toestel. We blijven op de huidige camera.");
        setTimeout(() => setCameraProblem(null), 4000);
      } catch {
        setCameraProblem("De camera kon niet opnieuw starten. Ga terug en probeer het opnieuw, of upload een foto.");
      }
    } finally {
      setSwitching(false);
    }
  }

  // Koppel de stream aan het videoelement zodra dat bestaat. iOS Safari wil muted en playsinline als attribuut.
  useEffect(() => {
    if (stage !== "camera") return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    video.muted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.srcObject = stream;
    const play = () => video.play().catch(() => {});
    video.addEventListener("loadedmetadata", play);
    play();
    return () => video.removeEventListener("loadedmetadata", play);
  }, [stage]);

  async function submit(blob: Blob, geometry: Geometry, backgroundWhitened = false) {
    setStage("busy");
    const form = new FormData();
    form.set("photo", blob, "selfie.jpg");
    form.set("geometry", JSON.stringify(geometry));
    form.set("consent", String(consent));
    form.set("country", country);
    if (backgroundWhitened) form.set("background_whitened", "true");
    const res = await fetch("/api/photos", { method: "POST", body: form });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Er ging iets mis. Probeer het opnieuw.");
      setStage("start");
      return;
    }
    setEdited(backgroundWhitened);
    track(json.approved ? "check_geslaagd" : "check_afgekeurd");
    setResult(json);
    setStage("result");
  }

  /** Maakt de achtergrond wit als de klant daarvoor koos. Lukt dat niet, dan gaat de foto ongewijzigd door. */
  async function maybeWhiten(source: HTMLCanvasElement | ImageBitmap, original: Blob, geometry: Geometry): Promise<{ blob: Blob; whitened: boolean }> {
    if (!whitenOptionEnabled() || !whiten) return { blob: original, whitened: false };
    try {
      const blob = await whitenBackground(source, geometry);
      showLocal(blob);
      return { blob, whitened: true };
    } catch {
      setNotice("De achtergrond wit maken lukte niet bij deze foto. We controleren je foto ongewijzigd.");
      return { blob: original, whitened: false };
    }
  }

  function leaveCamera() {
    stopCamera();
    setCameraProblem(null);
    setStage("start");
  }

  async function capture() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0); // niet gespiegeld: zo ziet de ambtenaar je ook
    stopCamera();
    setNotice(null);
    setStage("busy");
    const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), "image/jpeg", 0.95));
    showLocal(blob);
    let analysis;
    try {
      analysis = await analyseImage(canvas);
    } catch {
      setError("De foto kon niet worden gecontroleerd. Probeer het opnieuw.");
      setStage("start");
      return;
    }
    const problem = hint(analysis);
    if (problem || !analysis.geometry) {
      setError(problem ?? "Geen gezicht gevonden.");
      setStage("start");
      return;
    }
    const next = await maybeWhiten(canvas, blob, analysis.geometry);
    await submit(next.blob, analysis.geometry, next.whitened);
  }

  async function upload(file: File) {
    setError(null);
    setNotice(null);
    setStage("busy");
    showLocal(file);
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      const analysis = await analyseImage(bitmap);
      if (!analysis.geometry) {
        setError(hint(analysis) ?? "Geen gezicht gevonden.");
        setStage("start");
        return;
      }
      const next = await maybeWhiten(bitmap, file, analysis.geometry);
      await submit(next.blob, analysis.geometry, next.whitened);
    } catch {
      setError("We konden deze foto niet controleren. Controleer je internetverbinding en probeer het opnieuw, of kies een andere foto.");
      setStage("start");
    }
  }

  function order() {
    if (!result) return;
    track("naar_bestellen");
    addPhotoId(result.id);
    router.push("/bestellen");
  }

  return (
    <div className={`mx-auto ${stage === "busy" || stage === "result" ? "max-w-3xl" : "max-w-xl"}`}>
      {stage === "start" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <Heading className="text-2xl font-bold text-slate-900">Maak je pasfoto</Heading>
          <ul className="mt-4 space-y-1 text-slate-600">
            <li>Ga voor een lichte, effen muur staan, ongeveer een meter ervoor (wit of lichtgrijs; het hoeft niet perfect wit te zijn).</li>
            <li>Zorg voor gelijkmatig licht van voren, bijvoorbeeld met je gezicht naar een raam. Geen fel zonlicht of licht van opzij.</li>
            <li>Laat iemand anders de foto maken of zet je telefoon op ooghoogte.</li>
            <li>Kijk recht in de camera, mond dicht, neutraal.</li>
          </ul>
          {countries.length > 1 && (
            <div className="mt-6">
              <label htmlFor="document-country" className="field-label">Voor welk document?</label>
              <select id="document-country" value={country} onChange={(e) => setCountry(e.target.value as CountrySpec["code"])} className="input">
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c === "NL" ? "Nederlands paspoort of ID-kaart" : `${COUNTRIES[c].name}: ${COUNTRIES[c].documents.value.join(", ")}`}
                  </option>
                ))}
              </select>
              {country !== "NL" && (
                <p className="mt-2 text-sm text-slate-600">
                  De fotocontrole gebruikt de regels van {COUNTRIES[country].name} en geeft de uitleg in het {country === "PL" ? "Pools" : "Italiaans"}.
                  Of je ambassade een thuis geprinte foto accepteert, kun je het best vooraf navragen.
                </p>
              )}
            </div>
          )}
          <label className="mt-6 flex gap-3 text-sm text-slate-700">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-brand" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              Ik geef toestemming om mijn foto te verwerken voor het maken van pasfoto&apos;s. Zonder bestelling
              verwijderen we hem binnen 24 uur. Zie de <Link href="/privacy" className="underline">privacyverklaring</Link>.
            </span>
          </label>
          {whitenOptionEnabled() && (
            <label className="mt-4 flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
              <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-brand" checked={whiten} onChange={(e) => setWhiten(e.target.checked)} />
              <span>
                <span className="font-medium text-slate-900">Achtergrond wit maken (optioneel)</span>
                <span className="mt-0.5 block text-slate-600">
                  Dit is een bewerking van je foto. De officiële regels vragen een niet-bewerkte foto en een balie kan een bewerkte foto weigeren.
                  Zonder dit vinkje blijft je foto ongewijzigd, we sneden hem alleen bij.
                </span>
              </span>
            </label>
          )}
          {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button disabled={!consent || opening} onClick={openCamera} className="btn-primary disabled:opacity-40">
              {opening ? "Camera starten..." : "Camera openen"}
            </button>
            <button disabled={!consent} onClick={() => fileRef.current?.click()} className="btn-secondary disabled:opacity-40">
              Foto uploaden
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            />
          </div>
        </div>
      )}

      {stage === "camera" && (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between px-5 py-3 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-brand" /> Camera live
            </span>
            <span>{photoSize.width} x {photoSize.height} mm</span>
          </div>
          <div className="relative aspect-[3/4] bg-slate-900">
            <video ref={videoRef} autoPlay playsInline muted webkit-playsinline="true" className={`h-full w-full object-cover ${facing === "user" ? "-scale-x-100" : ""}`} />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-[62%] w-[52%] rounded-[50%] border-4 border-dashed border-white/80" />
            </div>
            {canSwitch && (
              <button
                type="button"
                onClick={switchCamera}
                disabled={switching}
                aria-label={facing === "user" ? "Wissel naar achtercamera" : "Wissel naar voorcamera"}
                className="absolute right-3 top-3 flex h-11 items-center gap-2 rounded-full bg-black/60 px-4 text-sm font-medium text-white disabled:opacity-50"
              >
                <span aria-hidden>⟲</span> {facing === "user" ? "Achtercamera" : "Voorcamera"}
              </button>
            )}
            <p className="absolute inset-x-4 bottom-4 rounded-xl bg-black/60 px-3 py-2 text-center text-sm text-white">
              {hintText ?? lightWarn ?? "Ziet er goed uit. Maak de foto."}
            </p>
          </div>
          {slow && model === "loading" && !problem && (
            <p className="px-5 text-center text-sm text-slate-600">
              Het laden van de gezichtscontrole duurt langer dan normaal. Even geduld, of ga terug en probeer het later opnieuw.
            </p>
          )}
          <div className="flex justify-center gap-3 p-5">
            <button onClick={capture} disabled={hintText !== null || problem !== null} className="btn-primary disabled:opacity-40">
              Foto maken
            </button>
            <button onClick={leaveCamera} className="btn-secondary">
              Annuleren
            </button>
          </div>
          {problem && (
            <div className="border-t border-slate-200 bg-amber-50 p-5 text-center text-sm text-amber-900">
              <p>{problem}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                {model === "failed" ? (
                  <button
                    onClick={() => {
                      setCameraProblem(null);
                      setModel("loading");
                      setModelTry((n) => n + 1);
                    }}
                    className="btn-primary"
                  >
                    Opnieuw proberen
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      leaveCamera();
                      setTimeout(() => fileRef.current?.click(), 50);
                    }}
                    className="btn-primary"
                  >
                    Foto uploaden
                  </button>
                )}
                <button onClick={leaveCamera} className="btn-secondary">
                  Terug
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {stage === "busy" && <CheckScan photoUrl={photoUrl} whiten={whiten} />}

      {stage === "result" && result && (
        <CheckResult
          preview={result.preview}
          approved={result.approved}
          check={result.check as Record<string, ResultPart | string>}
          advies={result.check.advies_voor_klant}
          correctionNotice={result.correction?.notice ?? notice}
          edited={edited}
          onOrder={order}
          onRetry={() => {
            setResult(null);
            setStage("start");
          }}
        />
      )}
    </div>
  );
}
