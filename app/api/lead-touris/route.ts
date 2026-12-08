import { z } from "zod";
import { isEmail, LIMITS, sendFormEmail } from "@/lib/email";

// POST /api/lead-touris: the lead of the /touris/gestionale-tour-operator landing (Carlo's HTML,
// whose FORM_ENDPOINT scripts/touris-landing.py points here). Flat JSON as the page sends it:
// { azienda, nome, email, telefono, modulo, pagina, inviato, stato, partenze?, problema?, utm_*... }
// The lead is emailed like the site's contact form and written as a row in the Google Sheet
// «Lead Touris (landing tour operator)» of dramane@studiogalilei.com, through the Apps Script web
// app of that sheet (its address, with the key, is TOURIS_SHEET_URL on Vercel: the repo is public).
// The answer is ok if at least one of the two kept the lead; otherwise the page opens WhatsApp.

const lead = z.record(z.string(), z.unknown());

// Order of the rows in the email; anything else the page sends follows.
const ORDER = ["nome", "azienda", "telefono", "email", "partenze", "problema", "stato", "modulo"];

/** Appends the lead to the sheet; false (and logged) if the sheet is not set up or refuses it. */
async function toSheet(fields: Record<string, unknown>): Promise<boolean> {
  const url = process.env.TOURIS_SHEET_URL;
  if (!url) {
    console.error("TOURIS_SHEET_URL non impostata");
    return false;
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
      signal: AbortSignal.timeout(15000),
    });
    const ok = res.ok && ((await res.json()) as { ok?: boolean }).ok === true;
    if (!ok) console.error("Il foglio dei lead Touris ha rifiutato la riga", res.status);
    return ok;
  } catch (error) {
    console.error("Foglio dei lead Touris non raggiungibile", error);
    return false;
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;

  let data: unknown;
  try {
    data = JSON.parse(await request.text());
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const parsed = lead.safeParse(data);
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
  const fields = parsed.data;
  if (fields.website) return Response.json({ ok: true }); // honeypot: a bot
  // «azione», «id» and «campi» are how the team Desk edits the sheet: from the public page they never pass
  delete fields.azione;
  delete fields.id;
  delete fields.campi;

  const keys = [
    ...ORDER.filter((k) => k in fields),
    ...Object.keys(fields).filter((k) => !ORDER.includes(k)),
  ];
  const rows = keys
    .slice(0, LIMITS.fields)
    .map(
      (k) =>
        [k.slice(0, LIMITS.key), String(fields[k] ?? "").slice(0, LIMITS.value)] as [
          string,
          string,
        ],
    )
    .filter(([, v]) => v.trim() !== "");
  if (!fields.nome || !fields.telefono) return Response.json({ ok: false }, { status: 400 });

  const name = [fields.nome, fields.azienda]
    .map((v) => String(v ?? "").replace(/[\r\n]+/g, " ").trim())
    .filter(Boolean)
    .join(", ")
    .slice(0, 140);

  if (!apiKey) console.error("RESEND_API_KEY non impostata");
  const [mailed, saved] = await Promise.all([
    apiKey
      ? sendFormEmail(apiKey, {
          type: "touris",
          rows,
          replyTo: isEmail(fields.email) ? fields.email : undefined,
          name,
        })
      : false,
    toSheet(fields),
  ]);
  const ok = mailed || saved;
  return Response.json({ ok, mailed, saved }, { status: ok ? 200 : 502 });
}
