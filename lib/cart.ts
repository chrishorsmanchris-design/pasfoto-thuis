"use client";

/** Goedgekeurde foto's van deze browser (max. 4 personen), bewaard tot er besteld is. */
const KEY = "pasfoto-ids";

export function getPhotoIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addPhotoId(id: string) {
  const ids = [...new Set([...getPhotoIds(), id])].slice(-4);
  localStorage.setItem(KEY, JSON.stringify(ids));
}

export function removePhotoId(id: string) {
  localStorage.setItem(KEY, JSON.stringify(getPhotoIds().filter((x) => x !== id)));
}

export function clearPhotoIds() {
  localStorage.removeItem(KEY);
}
