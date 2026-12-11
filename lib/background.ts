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
        outputCategoryMask: true,
        outputConfidenceMasks: false,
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

/** Geeft een JPEG-blob met witte achtergrond, of gooit een WhiteningError als het niet betrouwbaar lukt. */
export async function whitenBackground(source: HTMLCanvasElement | ImageBitmap, face: Geometry): Promise<Blob> {
  const w = source.width;
  const h = source.height;
  const seg = await getSegmenter();
  const result = seg.segment(source as HTMLCanvasElement);
  const cat = result.categoryMask;
  if (!cat) throw new WhiteningError("Geen masker");
  const mw = cat.width;
  const mh = cat.height;
  const data = cat.getAsUint8Array();

  // Welke waarde is "persoon"? Het midden van het gezicht hoort erbij; zo zijn we niet afhankelijk van de modelconventie.
  const fx = Math.min(mw - 1, Math.max(0, Math.round((face.centerX / w) * mw)));
  const fy = Math.min(mh - 1, Math.max(0, Math.round((((face.crownY + face.chinY) / 2) / h) * mh)));
  const personValue = data[fy * mw + fx];
  let person = 0;
  const alpha = new Uint8ClampedArray(mw * mh * 4);
  for (let i = 0; i < data.length; i++) {
    const isPerson = data[i] === personValue;
    if (isPerson) person++;
    alpha[i * 4 + 3] = isPerson ? 255 : 0;
  }
  cat.close();
  const share = person / data.length;
  if (share < 0.05 || share > 0.92) throw new WhiteningError("Onbetrouwbaar masker");

  const maskSmall = document.createElement("canvas");
  maskSmall.width = mw;
  maskSmall.height = mh;
  maskSmall.getContext("2d")!.putImageData(new ImageData(alpha, mw, mh), 0, 0);

  // Schaal het masker op en maak de rand zacht, zodat er geen hakkelige rand of lichte halo ontstaat.
  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = h;
  const mctx = mask.getContext("2d")!;
  mctx.imageSmoothingQuality = "high";
  mctx.filter = `blur(${Math.max(1.5, w / 400)}px)`;
  mctx.drawImage(maskSmall, 0, 0, w, h);

  const layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  const lctx = layer.getContext("2d")!;
  lctx.drawImage(source, 0, 0);
  lctx.globalCompositeOperation = "destination-in";
  lctx.drawImage(mask, 0, 0);

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const octx = out.getContext("2d")!;
  octx.fillStyle = "#ffffff";
  octx.fillRect(0, 0, w, h);
  octx.drawImage(layer, 0, 0);
  return new Promise<Blob>((resolve, reject) => out.toBlob((b) => (b ? resolve(b) : reject(new WhiteningError("Opslaan mislukt"))), "image/jpeg", 0.95));
}
