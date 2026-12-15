"use client";

import dynamic from "next/dynamic";
import type { Locale } from "@/lib/i18n/config";

const OrderForm = dynamic(() => import("./OrderForm"), { ssr: false });

export default function OrderFormClient({ lang = "nl" }: { lang?: Locale }) {
  return <OrderForm lang={lang} />;
}
