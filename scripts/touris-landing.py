#!/usr/bin/env python3
"""Pubblica la landing HTML di Carlo su /touris/gestionale-tour-operator.

Uso: python3 scripts/touris-landing.py <file.html>

Il file di Carlo ha immagini e video dentro (base64, ~6 MB): qui escono come file in
public/images/touris/ (nome = impronta del contenuto, così la cache non serve mai una
versione vecchia) e la pagina pulita va in content/touris-gestionale-tour-operator.html,
che app/[locale]/touris/gestionale-tour-operator/route.ts serve così com'è (GTM compreso).
"""
import base64, hashlib, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / "public/images/touris"
OUT = ROOT / "content/touris-gestionale-tour-operator.html"
EXT = {"image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "video/mp4": "mp4",
       "image/gif": "gif", "image/avif": "avif"}

src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
ASSETS.mkdir(parents=True, exist_ok=True)
used = set()

def save(m):
    mime, data = m.group(1), m.group(2)
    if mime not in EXT:
        return m.group(0)
    raw = base64.b64decode(data)
    name = f"{hashlib.sha256(raw).hexdigest()[:12]}.{EXT[mime]}"
    (ASSETS / name).write_bytes(raw)
    used.add(name)
    return f"/images/touris/{name}"

# Il modulo manda il lead a /api/lead-touris (mail come il modulo contatti); se l'invio
# fallisce la pagina apre WhatsApp. Carlo lascia FORM_ENDPOINT vuoto: lo mettiamo qui.
src, n = re.subn(r"const FORM_ENDPOINT\s*=\s*'[^']*';", "const FORM_ENDPOINT = '/api/lead-touris';", src)
if n != 1:
    sys.exit("FORM_ENDPOINT non trovato nel file: il modulo non saprebbe dove mandare il lead")

# Dopo l'invio: il lead è già partito, la pagina dice che lo chiamiamo entro un paio d'ore e
# mostra il calendario Cal.com per prenotare subito la call (un'ora), con WhatsApp sotto.
# Se il lead non è partito si apre WhatsApp come senza calendario.
PATCH = [
    # Dre, 4/12: nel modulo in alto niente sottotitolo, così da telefono si vede il logo del
    # Sole 24 ORE (il sottotitolo resta nel modulo in fondo)
    (r"(<div class=\"fcard hcta\">\s*<h2>[^<]*</h2>)<p class=\"fsub\">[^<]*</p>",
     r"\1"),
    (r"const CALENDAR_URL\s*=\s*'[^']*';",
     "const CALENDAR_URL = 'https://cal.com/studiogalilei/chiamata-conoscitiva';"),
    (re.escape("<p>Scegli giorno e ora della call gratuita: dura un'ora.</p></div><div class=\"cal\"><iframe title=\"Calendario per prenotare la call\" loading=\"lazy\"></iframe></div>`;"),
     "<p>Ti chiamiamo entro un paio d'ore, negli orari d'ufficio. Se preferisci, scegli subito tu giorno e ora della call gratuita (dura un'ora).</p></div><div class=\"cal\"></div><a class=\"btn wa block\" target=\"_blank\" rel=\"noopener\" style=\"margin-top:14px\">Preferisci scriverci? WhatsApp</a>`;"),
    (re.escape("textContent=`Grazie ${d.nome.split(' ')[0]}, ultimo passo`;"),
     "textContent=`Fatto, ${d.nome.split(' ')[0]}!`; form.querySelector('a.wa').href=wa;"),
    (re.escape("form.querySelector('iframe').src=u.toString(); track('calendar_view');"),
     "sgCalendario(form.querySelector('.cal'), d); track('calendar_view');"),
    (re.escape("form.scrollIntoView({behavior:'smooth',block:'start'}); return;"),
     "form.scrollIntoView({behavior:'smooth',block:'start'}); if(!FORM_ENDPOINT || !sent) window.open(wa,'_blank','noopener'); return;"),
    # il calendario ufficiale di Cal.com (si adatta in altezza) e la prenotazione fatta va a GTM,
    # a Meta (Schedule) e al foglio dei lead come «call_prenotata», con l'ora della call (call_il)
    (re.escape("</body>"), """<script src="/domande.js" defer></script>
<script>
function sgCalendario(el, lead){
 (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if(typeof namespace === "string"){cal.ns[namespace] = cal.ns[namespace] || api;p(cal.ns[namespace], ar);p(cal, ["initNamespace", namespace]);} else p(cal, ar); return;} p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
 Cal("init", "touris", {origin: "https://app.cal.com"});
 Cal.ns.touris("inline", {elementOrSelector: el, calLink: "studiogalilei/chiamata-conoscitiva", config: {name: lead.nome, email: lead.email, layout: "month_view", theme: "light"}});
 Cal.ns.touris("ui", {hideEventTypeDetails: true, layout: "month_view", theme: "light"});
 var gia = false;
 function prenotato(e){ // il segnale vecchio di Cal.com, il nuovo o tutti e due: conta il primo
  if(gia) return; gia = true;
  var x = (e && e.detail && e.detail.data) || {};
  var il = x.startTime || x.date || (x.booking && x.booking.startTime) || "";
  try{ (window.dataLayer = window.dataLayer || []).push({event: "call_booked"}); }catch(e){}
  try{ if(window.fbq) fbq("track", "Schedule"); }catch(e){}
  try{ fetch(FORM_ENDPOINT, {method: "POST", keepalive: true, headers: {"Content-Type": "application/json"}, body: JSON.stringify({...lead, stato: "call_prenotata", call_il: il, inviato: new Date().toISOString()})}); }catch(e){}
  if(window.sgDomande) sgDomande({nome: lead.nome, azienda: lead.azienda, telefono: lead.telefono, email: lead.email, call_il: il, tour: true, sa: [lead.partenze && "partenze", lead.problema && "tempo"]});
 }
 Cal.ns.touris("on", {action: "bookingSuccessful", callback: prenotato});
 Cal.ns.touris("on", {action: "bookingSuccessfulV2", callback: prenotato});
}
</script>
</body>"""),
]
for pattern, repl in PATCH:
    src, n = re.subn(pattern, (lambda m, r=repl: m.expand(r)) if "\\1" in repl else (lambda m, r=repl: r), src)
    if n != 1:
        sys.exit(f"Nel file di Carlo non trovo il pezzo da cambiare: {pattern[:70]}")

html = re.sub(r"data:([a-z]+/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)", save, src)
for f in ASSETS.iterdir():  # file di versioni precedenti che la pagina non usa più
    if f.name not in used:
        f.unlink()
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print(f"{OUT.relative_to(ROOT)}: {len(html)//1024} KB, {len(used)} file in {ASSETS.relative_to(ROOT)}")
