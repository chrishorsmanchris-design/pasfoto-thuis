import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { INCIDENT_LABEL, type IncidentType } from "@/lib/service/incidents";
import { reviewMode, serviceMode } from "@/lib/service/policy";
import { AddReview, IncidentActions, ReviewDraft, TestNotify, TicketDraft } from "@/components/ServiceActions";
import { googleConfigured } from "@/lib/service/reviews";
import { baseUrl } from "@/lib/mollie";

export const metadata = { title: "Klantenservice", robots: { index: false } };

const fmt = (d: string) => new Date(d).toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" });

async function Incidents() {
  await connection();
  const { data } = await supabaseAdmin()
    .from("incidents")
    .select("id, created_at, type, status, severity, source, title, summary, proposed_action, needs_owner, order_id, incident_events(created_at, actor, kind, message)")
    .not("status", "in", "(opgelost,gesloten)")
    .order("needs_owner", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);
  if (!data?.length) return <p className="mt-3 text-sm text-slate-500">Geen open incidenten.</p>;
  return (
    <ul className="mt-3 space-y-3">
      {data.map((i) => (
        <li key={i.id} className={`rounded-xl border bg-white p-4 ${i.needs_owner ? "border-amber-400" : ""}`}>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className={`rounded-full px-2 py-0.5 ${i.severity === "hoog" ? "bg-red-100 text-red-700" : "bg-slate-100"}`}>{i.severity}</span>
            <span>{INCIDENT_LABEL[i.type as IncidentType]}</span>
            <span>· {i.status}{i.needs_owner && " · wacht op jou"}</span>
            <span>· {i.source}</span>
            {i.order_id && <span>· bestelling {i.order_id.slice(0, 8)}</span>}
            {i.proposed_action && <span>· voorstel: {i.proposed_action}</span>}
            <span className="ml-auto">{fmt(i.created_at)}</span>
          </div>
          <p className="mt-1 font-medium">{i.title}</p>
          {i.summary && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{i.summary}</p>}
          <details className="mt-2 text-xs text-slate-500">
            <summary>Tijdlijn</summary>
            <ul className="mt-1 space-y-0.5">
              {[...(i.incident_events ?? [])]
                .sort((a, b) => a.created_at.localeCompare(b.created_at))
                .map((e, n) => (
                  <li key={n}>{fmt(e.created_at)} · {e.actor} · {e.kind}: {e.message}</li>
                ))}
            </ul>
          </details>
          <IncidentActions id={i.id} status={i.status} />
        </li>
      ))}
    </ul>
  );
}

async function Tickets() {
  await connection();
  const { data } = await supabaseAdmin()
    .from("tickets")
    .select("id, updated_at, status, customer_email, customer_name, subject, category, risk, summary, order_id, ticket_messages(id, created_at, direction, author, subject, body, agent_output)")
    .in("status", ["nieuw", "concept_klaar", "wacht_op_beheer"])
    .order("updated_at", { ascending: false })
    .limit(50);
  if (!data?.length) return <p className="mt-3 text-sm text-slate-500">Geen mails die op je wachten.</p>;
  return (
    <ul className="mt-3 space-y-3">
      {data.map((t) => {
        const msgs = [...(t.ticket_messages ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at));
        const draft = msgs.findLast((m) => m.direction === "concept");
        const out = draft?.agent_output as { beslissing?: { reason?: string }; interne_notitie?: string } | null;
        return (
          <li key={t.id} className={`rounded-xl border bg-white p-4 ${t.status === "wacht_op_beheer" ? "border-amber-400" : ""}`}>
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <span>{t.customer_name ?? t.customer_email}</span>
              {t.category && <span>· {t.category}</span>}
              {t.risk && <span>· risico {t.risk}</span>}
              {t.order_id && <span>· bestelling {t.order_id.slice(0, 8)}</span>}
              <span>· {t.status === "wacht_op_beheer" ? "wacht op jouw beslissing" : t.status}</span>
              <span className="ml-auto">{fmt(t.updated_at)}</span>
            </div>
            <p className="mt-1 font-medium">{t.subject}</p>
            {t.summary && <p className="text-sm text-slate-600">{t.summary}</p>}
            {out?.interne_notitie && (
              <p className="mt-1 text-xs text-amber-700">Agent: {out.interne_notitie}{out.beslissing?.reason ? ` (${out.beslissing.reason})` : ""}</p>
            )}
            <details className="mt-2 text-sm">
              <summary className="cursor-pointer text-xs text-slate-500">Gesprek ({msgs.filter((m) => m.direction !== "concept").length})</summary>
              {msgs.filter((m) => m.direction !== "concept").map((m) => (
                <div key={m.id} className={`mt-2 rounded-lg p-3 ${m.author === "klant" ? "bg-slate-50" : "bg-emerald-50"}`}>
                  <p className="text-xs text-slate-500">{m.author} · {fmt(m.created_at)}</p>
                  <p className="whitespace-pre-line">{m.body}</p>
                </div>
              ))}
            </details>
            {t.status === "nieuw" ? (
              <p className="mt-2 text-xs text-slate-500">De agent is hiermee bezig...</p>
            ) : (
              <TicketDraft id={t.id} subject={draft?.subject ?? `Re: ${t.subject}`} text={draft?.body?.startsWith("(geen antwoord)") ? "" : draft?.body ?? ""} />
            )}
          </li>
        );
      })}
    </ul>
  );
}

async function Reviews() {
  await connection();
  const { data } = await supabaseAdmin()
    .from("reviews")
    .select("id, created_at, source, author_name, rating, body, status, reply_draft")
    .in("status", ["nieuw", "concept_klaar"])
    .order("created_at", { ascending: false })
    .limit(50);
  return (
    <>
      {!data?.length && <p className="mt-3 text-sm text-slate-500">Geen reviews die op een antwoord wachten.</p>}
      <ul className="mt-3 space-y-3">
        {data?.map((r) => (
          <li key={r.id} className="rounded-xl border bg-white p-4">
            <p className="text-xs text-slate-500">
              {"★".repeat(r.rating ?? 0)}{"☆".repeat(5 - (r.rating ?? 0))} · {r.author_name ?? "anoniem"} · {r.source} · {fmt(r.created_at)}
            </p>
            {r.body && <p className="mt-1 text-sm">{r.body}</p>}
            {r.status === "nieuw" ? (
              <p className="mt-2 text-xs text-slate-500">Antwoord wordt nog geschreven.</p>
            ) : (
              <ReviewDraft id={r.id} text={r.reply_draft} source={r.source} />
            )}
          </li>
        ))}
      </ul>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm text-slate-600">Review handmatig toevoegen (bv. Trustpilot of Kiyoh)</summary>
        <AddReview />
      </details>
    </>
  );
}

/** Welke instellingen staan er? Alleen aanwezig of niet, nooit de waarde. */
function Config() {
  const on = (v?: string) => !!v;
  const e = process.env;
  const rows: [string, boolean, string][] = [
    ["Claude API (ANTHROPIC_API_KEY)", on(e.ANTHROPIC_API_KEY), "zonder dit kan de agent niet lezen of schrijven"],
    ["Postmark verzenden (POSTMARK_SERVER_TOKEN)", on(e.POSTMARK_SERVER_TOKEN), "zonder dit gaan er geen mails uit"],
    ["Postmark ontvangen (INBOUND_WEBHOOK_TOKEN)", on(e.INBOUND_WEBHOOK_TOKEN), "zonder dit weigert de webhook alle mail"],
    ["Meldingen (NTFY_TOPIC)", on(e.NTFY_TOPIC), "zonder dit geen pushmeldingen"],
    ["Cron (CRON_SECRET)", on(e.CRON_SECRET), "zonder dit draaien de dagelijkse controles niet"],
    ["Google-reviews (GOOGLE_*)", googleConfigured(), "optioneel; zonder dit voer je reviews zelf in"],
    ["Antwoord-aan-adres (MAIL_REPLY_TO)", on(e.MAIL_REPLY_TO), "alleen nodig bij route 2 (zie docs/serviceagent.md)"],
  ];
  const mollie = e.MOLLIE_API_KEY?.startsWith("live_") ? "live" : e.MOLLIE_API_KEY?.startsWith("test_") ? "test" : "niet ingesteld";
  return (
    <details className="mt-4 rounded-xl border bg-white p-4 text-sm">
      <summary className="cursor-pointer font-medium">Instellingen controleren</summary>
      <ul className="mt-3 space-y-1">
        {rows.map(([name, ok, note]) => (
          <li key={name}>
            <span className={ok ? "text-emerald-700" : "text-slate-400"}>{ok ? "✓" : "✗"}</span> {name}{" "}
            {!ok && <span className="text-xs text-slate-500">({note})</span>}
          </li>
        ))}
        <li>Mollie: {mollie}</li>
      </ul>
      <p className="mt-3 text-xs text-slate-500">
        Webhook voor Postmark: <code>{baseUrl()}/api/inbound/email?token=&lt;INBOUND_WEBHOOK_TOKEN&gt;</code>
      </p>
      <div className="mt-3"><TestNotify /></div>
    </details>
  );
}

export default function ServicePage() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Klantenservice</h1>
        <Link href="/admin" className="text-sm text-brand underline">Bestellingen</Link>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Mail: {serviceMode() === "auto" ? "de agent antwoordt zelf (jij beslist alleen over terugbetaling, garantie, privacy en klachten)" : "alle antwoorden wachten op jouw goedkeuring"} ·
        Reviews: {reviewMode() === "auto" ? "Google-reviews worden zelf beantwoord" : "antwoorden wachten op jouw goedkeuring"}
      </p>
      <Config />
      <h2 className="mt-8 text-lg font-semibold">Incidenten</h2>
      <Suspense fallback={<p className="mt-3 text-slate-500">Laden...</p>}><Incidents /></Suspense>
      <h2 className="mt-10 text-lg font-semibold">Klantmail</h2>
      <Suspense fallback={<p className="mt-3 text-slate-500">Laden...</p>}><Tickets /></Suspense>
      <h2 className="mt-10 text-lg font-semibold">Reviews</h2>
      <Suspense fallback={<p className="mt-3 text-slate-500">Laden...</p>}><Reviews /></Suspense>
    </section>
  );
}
