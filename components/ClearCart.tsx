"use client";

import { useEffect } from "react";
import { clearPhotoIds } from "@/lib/cart";

export default function ClearCart() {
  useEffect(() => clearPhotoIds(), []);
  return null;
}
