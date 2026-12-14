import { z } from "zod";
import { isEmail, LIMITS, sendFormEmail } from "@/lib/email";

// POST /api/lead-settore: the form of the sector landing pages of the new site (one page per sector,
// e.g. «Tour operator»). The page can be served from another address (it is a single HTML file),
// so the route answers CORS. Flat JSON: { settore, pagina, nome, azienda, email, telefono, ...answers }.
// The email to the team carries the sector in the subject, so a lead never arrives without context.

// The sectors that have a landing page: anything else is refused, so the subject can't be made up.
const SECTORS = [
  "Tour operator",
  "Noleggio container",
  "Carpenteria metallica",
  "Serramenti e infissi",
  "Arredo su misura",
  "Impresa edile",
  "Impianti",
  "Fotovoltaico",
  "Assistenza tecnica",
  "Trasporti e logistica",
  "Meccanica contoterzi",
  "Cantine",
] as const;

const lead = z.record(z.string(), z.unknown());

// Order of the rows in the email; anything else the page sends follows.
const ORDER = ["settore", "nome", "azienda", "telefono", "email", "partenze", "problema", "pagina"];

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const answer = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: CORS });

const clean = (v: unknown) =>
  String(v ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();

export async function POST(request: Request) {
  let data: unknown;
  try {
    data = JSON.parse(await request.text());
  } catch {
    return answer({ ok: false }, 400);
  }
  const parsed = lead.safeParse(data);
  if (!parsed.success) return answer({ ok: false }, 400);
  const fields = parsed.data;
  if (fields.website) return answer({ ok: true }); // honeypot: a bot
  delete fields.website;

  const sector = SECTORS.find((s) => s === clean(fields.settore));
  if (!sector || !clean(fields.nome) || !(clean(fields.telefono) || isEmail(fields.email)))
    return answer({ ok: false }, 400);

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
  if (rows.reduce((n, [k, v]) => n + k.length + v.length, 0) > LIMITS.total)
    return answer({ ok: false }, 413);

  const name = [fields.nome, fields.azienda].map(clean).filter(Boolean).join(", ").slice(0, 140);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY non impostata");
    return answer({ ok: false }, 500);
  }
  const sent = await sendFormEmail(apiKey, {
    type: "settore",
    title: sector + ", nuovo contatto dal sito",
    rows,
    replyTo: isEmail(fields.email) ? fields.email : undefined,
    name,
  });
  return answer({ ok: sent }, sent ? 200 : 502);
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
