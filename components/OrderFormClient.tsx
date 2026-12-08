"use client";

import dynamic from "next/dynamic";

const OrderForm = dynamic(() => import("./OrderForm"), { ssr: false });

export default function OrderFormClient() {
  return <OrderForm />;
}
