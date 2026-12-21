"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";

/** Telt een betaalde bestelling één keer per browsersessie (geen cookies, geen persoonsgegevens). */
export default function TrackPaid() {
  useEffect(() => {
    if (sessionStorage.getItem("paid-tracked")) return;
    sessionStorage.setItem("paid-tracked", "1");
    track("bestelling_betaald");
  }, []);
  return null;
}
