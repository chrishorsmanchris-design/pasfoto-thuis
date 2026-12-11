"use client";

import { FilesetResolver, ImageSegmenter } from "@mediapipe/tasks-vision";
import type { Geometry } from "./face";

/**
 * OPTIONEEL en standaard uit: maakt de achtergrond van de foto wit, in de browser (er gaat niets naar een server).
 * Dit is een bewerking van de foto. De officiële NL-regels vragen een niet-bewerkte foto (zie docs/onderzoek-bewerking-pasfoto.md),
 * dus de klant moet hier zelf voor kiezen en krijgt een duidelijke waarschuwing.
 */
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";

let segmenter: Promise<ImageSegmenter> | null = null;

function getSegmenter() {
  if (!segmenter) {
    const attempt = (async () => {
      const fs = await FilesetResolver.forVisionTasks(WASM);
      return ImageSegmenter.createFromOptions(fs, {
        baseOptions: { modelAssetPath: MODEL },
        runningMode: "IMAGE",
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    })();
    segmenter = attempt;
    attempt.catch(() => {
      if (segmenter === attempt) segmenter = null;
    });
  }
  return segmenter;
}

export class WhiteningError extends Error {}

const smoothstep = (lo: number, hi: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

/** Geeft een JPEG-blob met witte achtergrond, of gooit een WhiteningError als het niet betrouwbaar lukt. */
export async function whitenBackground(source: HTMLCanvasElement | ImageBitmap, face: Geometry): Promise<Blob> {
  const w = source.width;
  const h = source.height;
  const seg = await getSegmenter();
  const result = seg.segment(source as HTMLCanvasElement);
  const masks = result.confidenceMasks;
  if (!masks || masks.length === 0) throw new WhiteningError("Geen masker");
  const mw = masks[0].width;
  const mh = masks[0].height;

  // Kans per pixel dat het "persoon" is. Het model kan een of twee maskers geven; het masker dat in het midden
  // van het gezicht hoog scoort is dat van de persoon, zo zijn we niet afhankelijk van de volgorde.
  const fx = Math.min(mw - 1, Math.max(0, Math.round((face.centerX / w) * mw)));
  const fy = Math.min(mh - 1, Math.max(0, Math.round((((face.crownY + face.chinY) / 2) / h) * mh)));
  const arrays = masks.map((m) => m.getAsFloat32Array());
  let best = arrays[0];
  for (const a of arrays) if (a[fy * mw + fx] > best[fy * mw + fx]) best = a;
  const prob = Float32Array.from(best);
  masks.forEach((m) => m.close());
  if (prob[fy * mw + fx] < 0.5) throw new WhiteningError("Gezicht niet herkend als persoon");

  let person = 0;
  for (let i = 0; i < prob.length; i++) if (prob[i] > 0.5) person++;
  const share = person / prob.length;
  if (share < 0.05 || share > 0.92) throw new WhiteningError("Onbetrouwbaar masker");

  // Het masker is klein (256 px). Schaal het met vloeiende interpolatie op naar de foto, zodat er geen trapjes
  // ontstaan, en maak daarna de overgang strak maar zacht.
  const small = document.createElement("canvas");
  small.width = mw;
  small.height = mh;
  const sctx = small.getContext("2d")!;
  const img = sctx.createImageData(mw, mh);
  for (let i = 0; i < prob.length; i++) {
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = 255;
    img.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, prob[i])) * 255);
  }
  sctx.putImageData(img, 0, 0);

  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = h;
  const mctx = mask.getContext("2d", { willReadFrequently: true })!;
  mctx.imageSmoothingEnabled = true;
  mctx.imageSmoothingQuality = "high";
  mctx.filter = `blur(${Math.max(1, w / 500)}px)`;
  mctx.drawImage(small, 0, 0, w, h);
  mctx.filter = "none";
  // Overgang tussen "achtergrond" en "persoon" over een smalle band. De ondergrens ligt iets boven de helft,
  // zodat er geen rand van de oude achtergrond (halo) overblijft.
  const md = mctx.getImageData(0, 0, w, h);
  for (let i = 3; i < md.data.length; i += 4) md.data[i] = Math.round(smoothstep(0.42, 0.72, md.data[i] / 255) * 255);
  mctx.putImageData(md, 0, 0);

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const octx = out.getContext("2d")!;
  octx.fillStyle = "#ffffff";
  octx.fillRect(0, 0, w, h);
  const layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  const lctx = layer.getContext("2d")!;
  lctx.drawImage(source, 0, 0);
  lctx.globalCompositeOperation = "destination-in";
  lctx.drawImage(mask, 0, 0);
  octx.drawImage(layer, 0, 0);
  return new Promise<Blob>((resolve, reject) => out.toBlob((b) => (b ? resolve(b) : reject(new WhiteningError("Opslaan mislukt"))), "image/jpeg", 0.95));
}
