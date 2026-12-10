"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

async function call(url: string, method: string, body: unknown): Promise<string | null> {
  const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (res.ok) return null;
  const json = (await res.json().catch(() => ({}))) as { error?: string };
  return json.error ?? `Fout ${res.status}`;
}

/** Concept bekijken, aanpassen en versturen; of ticket sluiten / opnieuw laten analyseren. */
export function TicketDraft({ id, subject, text }: { id: string; subject: string | null; text: string | null }) {
  const router = useRouter();
  const [s, setS] = useState(subject ?? "");
  const [t, setT] = useState(text ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function act(body: unknown) {
    setBusy(true);
    setErr(await call(`/api/admin/service/tickets/${id}`, "POST", body));
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="mt-3 space-y-2">
      <input className="input text-sm" value={s} onChange={(e) => setS(e.target.value)} placeholder="Onderwerp" />
      <textarea className="input h-40 text-sm" value={t} onChange={(e) => setT(e.target.value)} placeholder="Antwoord" />
      <div className="flex flex-wrap gap-2">
        <button disabled={busy || !s || !t} onClick={() => act({ action: "versturen", subject: s, text: t })} className="rounded-full bg-brand px-4 py-1.5 text-xs text-white disabled:opacity-50">
          Versturen
        </button>
        <button disabled={busy} onClick={() => act({ action: "opnieuw" })} className="rounded-full border px-4 py-1.5 text-xs">
          Agent opnieuw laten kijken
        </button>
        <button disabled={busy} onClick={() => act({ action: "sluiten" })} className="rounded-full border px-4 py-1.5 text-xs">
          Sluiten zonder antwoord
        </button>
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}

const NEXT_STATUS: Record<string, { label: string; status: string }[]> = {
  nieuw: [{ label: "Oppakken", status: "in_behandeling" }, { label: "Opgelost", status: "opgelost" }],
  in_behandeling: [{ label: "Wacht op klant", status: "wacht_op_klant" }, { label: "Opgelost", status: "opgelost" }],
  wacht_op_klant: [{ label: "Opgelost", status: "opgelost" }, { label: "Sluiten", status: "gesloten" }],
  geescaleerd: [{ label: "Oppakken", status: "in_behandeling" }, { label: "Opgelost", status: "opgelost" }],
  opgelost: [{ label: "Sluiten", status: "gesloten" }],
};

export function IncidentActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  async function act(body: { status?: string; note?: string }) {
    setBusy(true);
    await call(`/api/admin/service/incidents/${id}`, "PATCH", body);
    setNote("");
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input className="input max-w-xs py-1 text-xs" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Notitie (optioneel)" />
      {(NEXT_STATUS[status] ?? []).map((n) => (
        <button key={n.status} disabled={busy} onClick={() => act({ status: n.status, note: note || undefined })} className="rounded-full border px-3 py-1 text-xs">
          {n.label}
        </button>
      ))}
      {note && (
        <button disabled={busy} onClick={() => act({ note })} className="rounded-full border px-3 py-1 text-xs">
          Alleen notitie
        </button>
      )}
    </div>
  );
}

export function ReviewDraft({ id, text, source }: { id: string; text: string | null; source: string }) {
  const router = useRouter();
  const [t, setT] = useState(text ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function act(body: unknown) {
    setBusy(true);
    setErr(await call(`/api/admin/service/reviews/${id}`, "POST", body));
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="mt-2 space-y-2">
      <textarea className="input h-24 text-sm" value={t} onChange={(e) => setT(e.target.value)} />
      <div className="flex gap-2">
        <button disabled={busy || !t} onClick={() => act({ action: "plaatsen", text: t })} className="rounded-full bg-brand px-4 py-1.5 text-xs text-white disabled:opacity-50">
          {source === "google" ? "Plaatsen op Google" : "Markeer als geplaatst (zelf plakken)"}
        </button>
        <button disabled={busy} onClick={() => act({ action: "overslaan" })} className="rounded-full border px-4 py-1.5 text-xs">
          Overslaan
        </button>
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}

export function AddReview() {
  const router = useRouter();
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true);
    await call("/api/admin/service/reviews", "POST", { author: author || undefined, rating, body: body || undefined });
    setAuthor("");
    setBody("");
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="mt-3 grid gap-2 rounded-xl border bg-white p-4 sm:grid-cols-[1fr_6rem]">
      <input className="input text-sm" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Naam reviewer" />
      <select className="input text-sm" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>{n} sterren</option>
        ))}
      </select>
      <textarea className="input h-20 text-sm sm:col-span-2" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Tekst van de review" />
      <button disabled={busy} onClick={submit} className="rounded-full bg-brand px-4 py-1.5 text-xs text-white sm:col-span-2 sm:justify-self-start">
        {busy ? "Antwoord wordt geschreven..." : "Review toevoegen en antwoord laten schrijven"}
      </button>
    </div>
  );
}

export function TestNotify() {
  const [state, setState] = useState<"idle" | "busy" | "ok" | string>("idle");
  async function send() {
    setState("busy");
    const err = await call("/api/admin/service/test-notify", "POST", {});
    setState(err ?? "ok");
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button onClick={send} disabled={state === "busy"} className="rounded-full border px-3 py-1 text-xs">
        Stuur testmelding
      </button>
      {state === "ok" && <span className="text-xs text-emerald-700">Verstuurd, kijk op je telefoon</span>}
      {state !== "idle" && state !== "busy" && state !== "ok" && <span className="text-xs text-red-600">{state}</span>}
    </span>
  );
}
