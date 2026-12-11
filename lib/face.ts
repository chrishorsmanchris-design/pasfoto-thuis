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

const probe = typeof document !== "undefined" ? document.createElement("canvas") : null;

/**
 * Snelle lichtcontrole op het live beeld (64 x 80 px): gezicht te donker of licht van één kant.
 * Dit is een hulpmiddel tijdens het mikken; de echte controle gebeurt na het maken van de foto.
 */
export function lightHint(video: HTMLVideoElement): string | null {
  if (!probe || !video.videoWidth) return null;
  probe.width = 64;
  probe.height = 80;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, 64, 80);
  const { data } = ctx.getImageData(0, 0, 64, 80);
  const mean = (x0: number, x1: number, y0: number, y1: number) => {
    let sum = 0, n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * 64 + x) * 4;
        sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        n++;
      }
    return sum / n;
  };
  const left = mean(19, 32, 24, 48);
  const right = mean(32, 45, 24, 48);
  const face = (left + right) / 2;
  if (face < 60) return "Te donker. Draai je naar een raam of zet een lamp achter de camera.";
  if (face > 235) return "Te fel. Ga uit direct zonlicht of zet de flits uit.";
  if (Math.abs(left - right) > 45) return "Het licht komt van één kant. Draai recht naar het licht.";
  return null;
}
