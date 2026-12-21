import { z } from "zod";
import { isEmail, LIMITS, sendFormEmail } from "@/lib/email";
import { phone } from "@/lib/telefono";

// POST /api/lead-settore: the form of the sector landing pages of the new site (one page per sector,
// e.g. «Tour operator»). The page can be served from another address (it is a single HTML file),
// so the route answers CORS. Flat JSON: { settore, pagina, nome, azienda, email, telefono, ...answers }.
// The email to the team carries the sector in the subject, so a lead never arrives without context.
// Since 21/12/2026 (Dre: «che i lead arrivino in modo clean») the lead is also a row of the Google Sheet of the
// leads, the one the Desk «Lead» zone reads, through the same Apps Script as the Touris landing (TOURIS_SHEET_URL).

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
  // the «Prenota» window of the other pages (home, guides, partner): no sector of its own
  "Sito",
] as const;

// The size question of each landing page, written in the sheet next to the sector.
const SIZE = ["tecnici", "mezzi", "cantieri", "commesse", "macchine", "impianti", "pose", "parco", "bottiglie", "clienti", "tipo", "persone"];

const lead = z.record(z.string(), z.unknown());

// Order of the rows in the email; anything else the page sends follows.
const ORDER = ["settore", "nome", "azienda", "telefono", "email", "partenze", "problema", "pagina"];

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

/** Appends the lead to the sheet of the leads; false (and logged) if the sheet is not set up or refuses it. */
async function toSheet(fields: Record<string, string>): Promise<boolean> {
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
    if (!ok) console.error("Il foglio dei lead ha rifiutato la riga", res.status);
    return ok;
  } catch (error) {
    console.error("Foglio dei lead non raggiungibile", error);
    return false;
  }
}

/** The page the lead comes from, without the query (the ad parameters go in their own columns). */
function pageOf(request: Request): string {
  try {
    const ref = new URL(request.headers.get("referer") ?? "");
    if (/(^|\.)studiogalilei\.com$/.test(ref.hostname)) return ref.origin + ref.pathname;
  } catch {}
  return "https://www.studiogalilei.com/";
}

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

  // the row of the sheet: the same names as the Touris landing; the sector goes in front of the problem
  const row: Record<string, string> = {
    nome: clean(fields.nome),
    azienda: clean(fields.azienda),
    email: clean(fields.email),
    telefono: phone(fields.telefono),
    partenze: clean(fields.partenze),
    // sector, the size question of each landing (tecnici, mezzi, cantieri...) and what makes them lose time
    problema: [
      sector,
      ...SIZE.filter((k) => clean(fields[k])).map((k) => k + ": " + clean(fields[k])),
      clean(fields.problema),
    ]
      .filter(Boolean)
      .join(". ")
      .slice(0, LIMITS.value),
    modulo: "settore",
    pagina: pageOf(request),
    inviato: new Date().toISOString(),
  };
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"])
    if (clean(fields[k])) row[k] = clean(fields[k]).slice(0, LIMITS.value);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) console.error("RESEND_API_KEY non impostata");
  const [sent, saved] = await Promise.all([
    apiKey
      ? sendFormEmail(apiKey, {
          type: "settore",
          title: sector === "Sito" ? "Nuovo contatto dal sito" : sector + ", nuovo contatto dal sito",
          rows,
          replyTo: isEmail(fields.email) ? fields.email : undefined,
          name,
        })
      : false,
    toSheet(row),
  ]);
  const ok = sent || saved;
  return answer({ ok, mailed: sent, saved }, ok ? 200 : 502);
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
