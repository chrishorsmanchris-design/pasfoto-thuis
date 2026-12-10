"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { analyseImage, analyseVideoFrame, getLandmarker, hint, type Geometry } from "@/lib/face";
import { addPhotoId } from "@/lib/cart";

type CheckPart = { oordeel: "ok" | "fout" | "twijfel"; toelichting: string };
type Result = {
  id: string;
  approved: boolean;
  preview: string;
  check: Record<string, CheckPart> & { advies_voor_klant: string };
};

const LABELS: Record<string, string> = {
  achtergrond: "Achtergrond",
  belichting: "Belichting",
  scherpte: "Scherpte",
  houding: "Houding",
  uitdrukking: "Uitdrukking",
  ogen_en_bril: "Ogen en bril",
  hoofdbedekking: "Hoofdbedekking",
};

type Stage = "start" | "camera" | "busy" | "result";

export default function PhotoMaker() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [consent, setConsent] = useState(false);
  const [stage, setStage] = useState<Stage>("start");
  const [liveHint, setLiveHint] = useState<string | null>("Camera starten...");
  const [error, setError] = useState<string | null>(null);
  const [cameraProblem, setCameraProblem] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  // Live begeleiding: analyseer ongeveer 5 frames per seconde.
  useEffect(() => {
    if (stage !== "camera") return;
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
          const next = hint(await analyseVideoFrame(video));
          if (!stop) {
            failures = 0;
            setLiveHint(next);
          }
        } catch {
          failures++;
          if (failures >= 3) {
            giveUp("De gezichtscontrole kon niet worden geladen. Controleer je internetverbinding of upload een foto.");
          }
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
  }, [stage]);

  async function openCamera() {
    setError(null);
    setCameraProblem(null);
    setLiveHint("Camera starten...");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Deze browser of verbinding staat camera-gebruik niet toe. Upload een foto, of open de pagina in Chrome, Safari of Firefox via https.");
      return;
    }
    try {
      const stream = await Promise.race([
        navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 15000)),
      ]);
      streamRef.current = stream;
      setStage("camera");
      getLandmarker().catch(() => {});
      requestAnimationFrame(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.play().catch(() => {});
      });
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
    }
  }

  async function submit(blob: Blob, geometry: Geometry) {
    setStage("busy");
    const form = new FormData();
    form.set("photo", blob, "selfie.jpg");
    form.set("geometry", JSON.stringify(geometry));
    form.set("consent", String(consent));
    const res = await fetch("/api/photos", { method: "POST", body: form });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Er ging iets mis. Probeer het opnieuw.");
      setStage("start");
      return;
    }
    setResult(json);
    setStage("result");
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
    const analysis = await analyseImage(canvas);
    const problem = hint(analysis);
    if (problem || !analysis.geometry) {
      setError(problem ?? "Geen gezicht gevonden.");
      setStage("start");
      return;
    }
    const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), "image/jpeg", 0.95));
    await submit(blob, analysis.geometry);
  }

  async function upload(file: File) {
    setError(null);
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const analysis = await analyseImage(bitmap);
    if (!analysis.geometry) {
      setError(hint(analysis) ?? "Geen gezicht gevonden.");
      return;
    }
    await submit(file, analysis.geometry);
  }

  function order() {
    if (!result) return;
    addPhotoId(result.id);
    router.push("/bestellen");
  }

  return (
    <div className="mx-auto max-w-xl">
      {stage === "start" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Maak je pasfoto</h1>
          <ul className="mt-4 space-y-1 text-slate-600">
            <li>Ga voor een lichte, egale muur staan (wit of lichtgrijs).</li>
            <li>Zorg voor gelijkmatig licht, bijvoorbeeld voor een raam.</li>
            <li>Laat iemand anders de foto maken of zet je telefoon op ooghoogte.</li>
            <li>Kijk recht in de camera, mond dicht, neutraal.</li>
          </ul>
          <label className="mt-6 flex gap-3 text-sm text-slate-700">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-brand" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              Ik geef toestemming om mijn foto te verwerken voor het maken van pasfoto&apos;s. Zonder bestelling
              verwijderen we hem binnen 24 uur. Zie de <Link href="/privacy" className="underline">privacyverklaring</Link>.
            </span>
          </label>
          {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button disabled={!consent} onClick={openCamera} className="btn-primary disabled:opacity-40">
              Camera openen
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
            <span>35 x 45 mm</span>
          </div>
          <div className="relative aspect-[3/4] bg-slate-900">
            <video ref={videoRef} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-[62%] w-[52%] rounded-[50%] border-4 border-dashed border-white/80" />
            </div>
            <p className="absolute inset-x-4 bottom-4 rounded-xl bg-black/60 px-3 py-2 text-center text-sm text-white">
              {liveHint ?? "Ziet er goed uit. Maak de foto."}
            </p>
          </div>
          <div className="flex justify-center p-5">
            <button onClick={capture} disabled={liveHint !== null || cameraProblem !== null} className="btn-primary disabled:opacity-40">
              Foto maken
            </button>
          </div>
          {cameraProblem && (
            <div className="border-t border-slate-200 bg-amber-50 p-5 text-center text-sm text-amber-900">
              <p>{cameraProblem}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    leaveCamera();
                    setTimeout(() => fileRef.current?.click(), 50);
                  }}
                  className="btn-primary"
                >
                  Foto uploaden
                </button>
                <button onClick={leaveCamera} className="btn-secondary">
                  Terug
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {stage === "busy" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-lg font-semibold">We controleren je foto op de officiële eisen...</p>
          <p className="mt-2 text-slate-500">Dit duurt meestal een paar seconden.</p>
        </div>
      )}

      {stage === "result" && result && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 sm:flex-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.preview} alt="Voorbeeld van je pasfoto" className="w-40 rounded-lg border" />
            <div>
              <h2 className={`text-xl font-bold ${result.approved ? "text-brand-dark" : "text-amber-700"}`}>
                {result.approved ? "Je foto voldoet aan de eisen" : "Nog niet helemaal goed"}
              </h2>
              <p className="mt-2 text-slate-600">{result.check.advies_voor_klant}</p>
            </div>
          </div>
          <ul className="mt-6 divide-y text-sm">
            {Object.entries(LABELS).map(([key, label]) => {
              const part = result.check[key];
              return (
                <li key={key} className="flex gap-3 py-2">
                  <span>{part.oordeel === "ok" ? "✓" : part.oordeel === "fout" ? "✗" : "?"}</span>
                  <span className="w-32 font-medium">{label}</span>
                  <span className="text-slate-600">{part.toelichting}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            {result.approved && (
              <button onClick={order} className="btn-primary">
                Bestellen
              </button>
            )}
            <button
              onClick={() => {
                setResult(null);
                setStage("start");
              }}
              className="btn-secondary"
            >
              Opnieuw proberen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
