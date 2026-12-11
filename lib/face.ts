"use client";

import { FaceLandmarker, FilesetResolver, type NormalizedLandmark } from "@mediapipe/tasks-vision";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

let landmarker: Promise<FaceLandmarker> | null = null;
let mode: "VIDEO" | "IMAGE" = "VIDEO";

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/** iPhone, iPad en iPadOS (meldt zich als Mac met aanraakscherm). */
function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

async function createLandmarker(): Promise<FaceLandmarker> {
  const fs = await withTimeout(FilesetResolver.forVisionTasks(WASM), 12000, "Gezichtsmodel ophalen duurde te lang");
  const make = (delegate: "GPU" | "CPU") =>
    FaceLandmarker.createFromOptions(fs, {
      baseOptions: { modelAssetPath: MODEL, delegate },
      runningMode: "VIDEO",
      numFaces: 2,
    });
  // De GPU-delegate blijft op iOS Safari vaak hangen zonder fout. Daar starten we direct op de CPU.
  // Elders krijgt de GPU een korte tijd, daarna volgt de CPU.
  if (!isIOS()) {
    try {
      return await withTimeout(make("GPU"), 8000, "GPU-delegate startte niet");
    } catch {
      /* val terug op de CPU */
    }
  }
  return await withTimeout(make("CPU"), 15000, "Gezichtsmodel laden duurde te lang");
}

/**
 * Laadt het gezichtsmodel; draait volledig in de browser, er gaat niets naar een server.
 * Faalt het laden (elke stap heeft een eigen tijdslimiet), dan wordt de fout doorgegeven en kan een volgende aanroep opnieuw proberen.
 */
export function getLandmarker() {
  if (!landmarker) {
    const attempt = createLandmarker();
    landmarker = attempt;
    attempt.catch(() => {
      if (landmarker === attempt) landmarker = null;
    });
  }
  return landmarker;
}

async function setMode(lm: FaceLandmarker, next: "VIDEO" | "IMAGE") {
  if (mode !== next) {
    await lm.setOptions({ runningMode: next });
    mode = next;
  }
}

// MediaPipe Face Mesh indexen
const CHIN = 152;
const FOREHEAD = 10;
const LEFT_CHEEK = 234;
const RIGHT_CHEEK = 454;
const LEFT_EYE = 33;
const RIGHT_EYE = 263;

export interface Geometry {
  crownY: number;
  chinY: number;
  centerX: number;
}

export interface Analysis {
  faces: number;
  geometry?: Geometry;
  /** Hoek van de ooglijn in graden (0 = recht). */
  rollDeg?: number;
  /** Lengte kin-kruin als fractie van de beeldhoogte. */
  faceFraction?: number;
  /** Horizontale afwijking van het midden, -0,5..0,5. */
  offsetX?: number;
}

/**
 * Schat de geometrie uit de landmarks. Landmark 10 ligt rond de haargrens; de kruin ligt daarboven.
 * De factor 0,25 is een heuristiek en moet met echte foto's worden afgesteld.
 */
function analyse(points: NormalizedLandmark[][], width: number, height: number): Analysis {
  if (points.length !== 1) return { faces: points.length };
  const p = points[0];
  const chinY = p[CHIN].y * height;
  const foreheadY = p[FOREHEAD].y * height;
  const crownY = foreheadY - 0.25 * (chinY - foreheadY);
  const centerX = ((p[LEFT_CHEEK].x + p[RIGHT_CHEEK].x) / 2) * width;
  const dy = (p[RIGHT_EYE].y - p[LEFT_EYE].y) * height;
  const dx = (p[RIGHT_EYE].x - p[LEFT_EYE].x) * width;
  return {
    faces: 1,
    geometry: { crownY, chinY, centerX },
    rollDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
    faceFraction: (chinY - crownY) / height,
    offsetX: centerX / width - 0.5,
  };
}

export async function analyseVideoFrame(video: HTMLVideoElement): Promise<Analysis> {
  const lm = await getLandmarker();
  await setMode(lm, "VIDEO");
  const res = lm.detectForVideo(video, performance.now());
  return analyse(res.faceLandmarks, video.videoWidth, video.videoHeight);
}

export async function analyseImage(image: ImageBitmap | HTMLCanvasElement): Promise<Analysis> {
  const lm = await getLandmarker();
  await setMode(lm, "IMAGE");
  const res = lm.detect(image);
  return analyse(res.faceLandmarks, image.width, image.height);
}

/** Live aanwijzing voor de klant, of null als alles goed lijkt. */
export function hint(a: Analysis): string | null {
  if (a.faces === 0) return "We zien geen gezicht. Kijk recht in de camera.";
  if (a.faces > 1) return "Er staat meer dan één persoon in beeld.";
  if (a.faceFraction! > 0.7) return "Iets verder van de camera af.";
  if (a.faceFraction! < 0.3) return "Kom iets dichterbij.";
  if (Math.abs(a.offsetX!) > 0.08) return "Ga in het midden van het kader staan.";
  if (Math.abs(a.rollDeg!) > 4) return "Houd je hoofd recht.";
  return null;
}
