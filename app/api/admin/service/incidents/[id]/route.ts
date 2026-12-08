import { NextResponse } from "next/server";
import { z } from "zod";
import { logIncidentEvent, setIncidentStatus } from "@/lib/service/incidents";

const Body = z.object({
  status: z.enum(["nieuw", "in_behandeling", "wacht_op_klant", "geescaleerd", "opgelost", "gesloten"]).optional(),
  note: z.string().max(2000).optional(),
});

/** Beheer: status van een incident wijzigen en/of een notitie toevoegen. */
export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = Body.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Ongeldig verzoek" }, { status: 400 });
  if (parsed.data.status) await setIncidentStatus(id, parsed.data.status, "beheer", parsed.data.note);
  else if (parsed.data.note) await logIncidentEvent(id, "beheer", "notitie", parsed.data.note);
  return NextResponse.json({ ok: true });
}
