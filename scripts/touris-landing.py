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

html = re.sub(r"data:([a-z]+/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)", save, src)
for f in ASSETS.iterdir():  # file di versioni precedenti che la pagina non usa più
    if f.name not in used:
        f.unlink()
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print(f"{OUT.relative_to(ROOT)}: {len(html)//1024} KB, {len(used)} file in {ASSETS.relative_to(ROOT)}")
