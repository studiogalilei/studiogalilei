import { z } from "zod";
import { isEmail, LIMITS, sendFormEmail } from "@/lib/email";

// POST /api/lead-touris: the lead of the /touris/gestionale-tour-operator landing (Carlo's HTML,
// whose FORM_ENDPOINT scripts/touris-landing.py points here). Flat JSON as the page sends it:
// { azienda, nome, email, telefono, modulo, pagina, inviato, stato, partenze?, problema?, utm_*... }
// The lead is emailed like the site's contact form. On a non-2xx answer the page opens WhatsApp.

const lead = z.record(z.string(), z.unknown());

// Order of the rows in the email; anything else the page sends follows.
const ORDER = ["nome", "azienda", "telefono", "email", "partenze", "problema", "stato", "modulo"];

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY non impostata");
    return Response.json({ ok: false }, { status: 500 });
  }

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

  const sent = await sendFormEmail(apiKey, {
    type: "touris",
    rows,
    replyTo: isEmail(fields.email) ? fields.email : undefined,
    name,
  });
  return Response.json({ ok: sent }, { status: sent ? 200 : 502 });
}
