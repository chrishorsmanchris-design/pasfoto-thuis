"use client";

import { useRouter } from "next/navigation";

export default function AdminActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  async function set(next: "geprint" | "verzonden") {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    router.refresh();
  }
  return (
    <span className="flex gap-2">
      {status === "betaald" && (
        <button onClick={() => set("geprint")} className="rounded-full border px-3 py-1 text-xs">
          Geprint
        </button>
      )}
      {(status === "betaald" || status === "geprint") && (
        <button onClick={() => set("verzonden")} className="rounded-full bg-brand px-3 py-1 text-xs text-white">
          Verzonden
        </button>
      )}
    </span>
  );
}
