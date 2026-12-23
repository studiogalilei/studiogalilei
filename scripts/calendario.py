#!/usr/bin/env python3
"""Il calendario del sito e' quello di Dre su Cal.com (22/12/2026: Matteo non lavora piu' con Studio Galilei).

Il file unico «Sito SG.html» contiene ancora il Calendly di Matteo: sito-web.py passa ogni pagina da sistema(),
cosi' il vecchio indirizzo non torna alla prossima rigenerazione. Se resta un riferimento si ferma.

Da solo sistema le pagine gia' generate e aggiorna l'impronta di prenota.js:  python3 scripts/calendario.py
"""
import glob
import hashlib
import os
import re

CAL = "https://cal.com/studiogalilei/chiamata-conoscitiva"
VECCHIO = "https://calendly.com/matteo-studiogalilei/30min"

# il modulo in fondo alle landing: dopo l'invio compare il calendario, disegnato da sgCalendario (scripts/prenota.js)
INIZIO = re.compile(r"var cu=window\.SG_CAL\|\|'" + re.escape(VECCHIO) + r"',cq='.*?;var card=")
QUADRO = """<iframe class="lp-cal" title="Calendly" src="'+cu+cq+'"></iframe><a class="lp-calno" href="'+cu+cq+'\""""
FINE = re.compile(r"window\.addEventListener\('message',function\(ev\)\{if\(ev\.origin!=='https://calendly\.com'.*?return;(var t=.*?catch\(_\)\{\})\}\);", re.S)

PRIVACY = [
    ("Calendly LLC", "Cal.com, Inc."),
    ('<a href="https://calendly.com/legal/privacy-notice" target="_blank" rel="noopener">Calendly', '<a href="https://cal.com/privacy" target="_blank" rel="noopener">Cal.com'),
    ("Google, Vercel e Calendly", "Google, Vercel e Cal.com"),
    ("Google, Vercel and Calendly", "Google, Vercel and Cal.com"),
    ("aprono Calendly in una nuova scheda", "aprono il calendario di Cal.com"),
    ("open Calendly in a new tab", "open the Cal.com calendar"),
]


def sistema(p, nome):
    if "var cu=window.SG_CAL" in p:
        p, a = INIZIO.subn(lambda _: "var cu='%s?name='+encodeURIComponent(nm)+'&email='+encodeURIComponent(d.email||'');var card=" % CAL, p)
        b = p.count(QUADRO)
        p = p.replace(QUADRO, """<div id="lpcal"></div><a class="lp-calno" href="'+cu+'\"""")
        p, c = FINE.subn(lambda m: "window.sgCalendario(document.getElementById('lpcal'),{nome:nm,email:d.email},function(){%s});" % m.group(1), p)
        assert (a, b, c) == (1, 1, 1), ("modulo col calendario non riconosciuto", nome, a, b, c)
    # le domande veloci (public/domande.js) sanno cosa ha gia' scritto nel modulo: si passa tutto, non solo nome e mail
    p = p.replace("(document.getElementById('lpcal'),{nome:nm,email:d.email},", "(document.getElementById('lpcal'),Object.assign({},d,{nome:nm}),")
    p = p.replace(VECCHIO, CAL)
    if nome in ("privacy.html", "en-privacy.html"):
        for x, y in PRIVACY:
            p = p.replace(x, y)
        assert "Calendly" not in p, ("Calendly ancora nella privacy", nome)
    assert not re.search(r"calendly\.com", p), ("indirizzo di Calendly rimasto", nome)
    return p


def main():
    radice = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    js = open(os.path.join(radice, "scripts", "prenota.js"), "rb").read()
    nuovo = hashlib.sha1(js).hexdigest()[:12] + ".js"
    vecchi, n = set(), 0
    for f in sorted(glob.glob(os.path.join(radice, "public", "sito-pagine", "*.html"))):
        prima = open(f, encoding="utf-8", newline="").read()
        p = sistema(prima, os.path.basename(f))
        m = re.search(r'</script><script src="/sito/a/([0-9a-f]{12}\.js)" defer></script>', p)
        assert m, ("manca prenota.js", f)
        vecchi.add(m.group(1))
        p = p.replace("/sito/a/" + m.group(1), "/sito/a/" + nuovo)
        if p != prima:
            open(f, "w", encoding="utf-8", newline="").write(p)
            n += 1
    asset = os.path.join(radice, "public", "sito", "a")
    open(os.path.join(asset, nuovo), "wb").write(js)
    for v in vecchi - {nuovo}:
        os.remove(os.path.join(asset, v))
    print(n, "pagine sistemate, prenota.js:", nuovo)


if __name__ == "__main__":
    main()
