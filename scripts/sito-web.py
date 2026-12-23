#!/usr/bin/env python3
"""Versione web del sito nuovo (Dre, 21/12/2026: «alleggeriscilo», «ottimizza SEO e GEO e metti clean»).

Il sito si lavora come un file unico, «Sito SG.html» (si apre anche senza internet: le 38 pagine stanno compresse
in <script id="sgz">, con immagini, font e la guida PDF dentro). Per studiogalilei.com questo script ne fa un
sito vero, una pagina per indirizzo:

  /                -> home italiana        /en              -> home inglese
  /impianti        -> landing impianti     /en/impianti     -> la stessa in inglese   (e cosi' per ogni pagina)

- ogni pagina e' un file in public/sito-pagine/ (proxy.ts la serve al suo indirizzo, l'elenco e' lib/sito-pagine.ts);
- immagini, font, PDF, il foglio di stile comune e gli svg grandi stanno in public/sito/a/ col nome = impronta del
  contenuto: il browser li scarica una volta e li tiene;
- per Google e le AI: titolo e descrizione, indirizzo canonico, collegamento tra le due lingue (hreflang), Open Graph,
  schede schema.org (l'azienda su ogni pagina, le domande frequenti dove ci sono, gli articoli per le guide),
  sitemap.xml, robots.txt e llms.txt;
- la lingua: chi arriva va nella lingua del dispositivo (o in quella scelta col link in fondo alla pagina), ma i
  motori di ricerca e le AI no, cosi' leggono entrambe le versioni;
- i vecchi link col cancelletto (studiogalilei.com/#/impianti.html) portano alla pagina giusta.

Uso:  python3 scripts/sito-web.py "<percorso>/Sito SG.html"
Poi: npm run build, prova in locale, pubblicazione.
"""
import base64
import gzip
import hashlib
import html
import json
import os
import re
import shutil
import sys
import urllib.parse

import calendario

SITO = "https://www.studiogalilei.com"
SOGLIA = 3000  # i data: piu' corti restano dentro la pagina (icone piccole)
QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.join(QUI, "..")
PUBLIC = os.path.join(RADICE, "public")
ASSET = os.path.join(PUBLIC, "sito", "a")
PAGINE_DIR = os.path.join(PUBLIC, "sito-pagine")
EXT = {"image/png": "png", "image/webp": "webp", "image/jpeg": "jpg", "image/svg+xml": "svg",
       "font/woff2": "woff2", "font/woff": "woff", "application/pdf": "pdf", "text/css": "css",
       "text/javascript": "js"}

# descrizioni per le pagine che non ce l'hanno nel file
DESCRIZIONI = {
    "index.html": "Gestionali e software su misura con l'intelligenza artificiale per le aziende italiane. Un team "
                  "dedicato progetta, sviluppa e segue il sistema nel tempo, con la finanza agevolata. Prima ora di "
                  "analisi gratuita.",
    "en-index.html": "Custom management software and AI for Italian companies. A dedicated team designs, builds and "
                     "looks after the system over time, with grants and subsidised finance. Free first hour of analysis.",
    "partner.html": "Per le agenzie di marketing e comunicazione: offri gestionali e AI ai tuoi clienti senza un "
                    "reparto tecnico, in segnalazione o con il tuo marchio. La Platform per l'agenzia è gratuita.",
    "en-partner.html": "For marketing and communication agencies: offer custom software and AI to your clients without "
                       "an in-house tech team, as a referral or under your brand. The agency Platform is free.",
    "privacy.html": "Informativa privacy e cookie di Studio Galilei Srl, con l'uso dei dati delle API di Google.",
    "en-privacy.html": "Privacy and cookie policy of Studio Galilei Srl, including the use of Google API data.",
}
TITOLI = {
    "index.html": "Studio Galilei, gestionali e software su misura con l'AI",
    "en-index.html": "Studio Galilei, custom management software and AI",
}

PARTNER_IT = {"sending": "Invio in corso", "thanks": "Grazie, abbiamo ricevuto la tua richiesta. Ti scriviamo entro un giorno lavorativo.",
              "fail": "Invio non riuscito. Riprova tra poco oppure scrivi a dramane@studiogalilei.com."}
PARTNER_EN = {"sending": "Sending", "thanks": "Thank you, we have received your request. We will get back to you within one working day.",
              "fail": "We couldn't send your request. Please try again shortly or write to dramane@studiogalilei.com."}
INVIA_PARTNER = (
    "if (!ok) { msg.textContent = %s; return; }"
    " const T = %s, b = f.querySelector('button[type=submit]'), campi = {};"
    " new FormData(f).forEach((v, k) => { campi[k] = String(v).trim(); });"
    " campi.pagina = location.origin + location.pathname;"
    " b.disabled = true; msg.textContent = T.sending;"
    " fetch('/api/invia-email', {method: 'POST', headers: {'Content-Type': 'application/json'},"
    " body: JSON.stringify({tipo: 'partner', replyto: campi.email, campi})})"
    " .then(r => r.json().catch(() => ({})).then(j => { if (!r.ok || !j.ok) throw new Error('ko'); }))"
    " .then(() => { msg.textContent = T.thanks; f.reset(); })"
    " .catch(() => { msg.textContent = T.fail; })"
    " .finally(() => { b.disabled = false; });"
)

scritti = {}


def salva(byte, mime):
    nome = hashlib.sha1(byte).hexdigest()[:12] + "." + EXT[mime]
    if nome not in scritti:
        with open(os.path.join(ASSET, nome), "wb") as f:
            f.write(byte)
        scritti[nome] = len(byte)
    return "/sito/a/" + nome


B64 = re.compile(r"data:([a-z0-9/+.-]+);base64,([A-Za-z0-9+/=]{%d,})" % SOGLIA)
SVG = re.compile(r"data:image/svg\+xml,([^\"'\s)\\]{%d,})" % SOGLIA)


def stacca(testo):
    def b64(m):
        if m.group(1) not in EXT:
            return m.group(0)
        return salva(base64.b64decode(m.group(2)), m.group(1))

    def svg(m):
        dec = urllib.parse.unquote(m.group(1))
        if not (dec.lstrip().startswith("<svg") and dec.rstrip().endswith("</svg>")):
            return m.group(0)
        return salva(dec.encode("utf-8"), "image/svg+xml")

    return SVG.sub(svg, B64.sub(b64, testo))


def indirizzo(pagina):
    """impianti.html -> /impianti ; en-impianti.html -> /en/impianti ; index.html -> / ; en-index.html -> /en"""
    en = pagina.startswith("en-")
    nome = (pagina[3:] if en else pagina)[:-5]
    base = "/en" if en else ""
    return (base + "/" + nome) if nome != "index" else (base or "/")


def testo(x):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", x))).strip()


def main(sorgente):
    s = open(sorgente, encoding="utf-8").read()
    m = re.search(r'<script id="sgz"[^>]*>(.*?)</script>', s, re.S)
    assert m, "manca il blocco sgz: e' il file giusto?"
    D = json.loads(gzip.decompress(base64.b64decode(m.group(1).strip())))
    P = D["P"]
    for k in P:
        assert (k[3:] if k.startswith("en-") else "en-" + k) in P, ("manca la versione nell'altra lingua di", k)

    for d in (ASSET, PAGINE_DIR):
        shutil.rmtree(d, ignore_errors=True)
        os.makedirs(d)
    if os.path.exists(os.path.join(PUBLIC, "sito.html")):
        os.remove(os.path.join(PUBLIC, "sito.html"))
    for f in os.listdir(os.path.join(PUBLIC, "sito")):
        if f != "a":
            p = os.path.join(PUBLIC, "sito", f)
            shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)

    # pezzi comuni: il foglio di stile diventa un file, il resto (immagini, font, PDF) indirizzi
    I = {}
    for k, v in D["I"].items():
        v = stacca(v)
        if v.startswith(("/sito/", "data:")):
            I[k] = ("url", v)
        else:
            I[k] = ("css", salva(v.encode("utf-8"), "text/css"))
    pdf = I.get("guida-platform.pdf", ("", ""))[1]
    # la finestra «Prenota» (scelta, dati, calendario) su ogni pagina: il file sta in scripts/prenota.js
    prenota = salva(open(os.path.join(RADICE, "scripts", "prenota.js"), "rb").read(), "text/javascript")

    mappa = {k: indirizzo(k) for k in P}
    mappa_js = json.dumps(mappa, separators=(",", ":"))

    # script in testa a ogni pagina: parte prima di tutto il resto
    testa = (
        "<script>(function(){var M=%s;"
        "function u(h){var a=String(h).split('#'),p=M[a[0]];return p?p+(a[1]?'#'+a[1]:''):null}"
        # vecchi link col cancelletto: studiogalilei.com/#/impianti.html
        "var h=location.hash;if(h.indexOf('#/')===0){var x=u(h.slice(2));location.replace(x||(location.pathname.indexOf('/en')===0?'/en':'/'));return}"
        # lingua: scelta salvata, altrimenti il dispositivo; motori di ricerca e AI restano dove sono
        "if(!/bot|crawl|spider|slurp|google|bing|yandex|baidu|duckduck|facebookexternal|gpt|claude|anthropic|perplexity|lighthouse|headless/i.test(navigator.userAgent)){"
        "try{var l=localStorage.getItem('sg-lang');if(l!=='en'&&l!=='it')l=/^it\\b/i.test(navigator.language||'it')?'it':'en';"
        "var p=location.pathname.replace(/\\/$/,'')||'/',en=p==='/en'||p.indexOf('/en/')===0;"
        "if(l==='en'&&!en){location.replace((p==='/'?'/en':'/en'+p)+location.hash);return}"
        "if(l==='it'&&en){location.replace((p.slice(3)||'/')+location.hash);return}}catch(_){}}"
        # le pagine si chiamavano per nome di file: i link interni restano validi
        "var G={gen:0,iv:[],to:[],ls:[]};window.__sg=G;['W','D'].forEach(function(n){var o=n==='W'?window:document;G['add'+n]=function(t,f,q){o.addEventListener(t,f,q)}});"
        "window.__sgGo=function(x){location.href=u(x)||'/'};"
        "document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var x=a.getAttribute('href');"
        "if(/^[a-z0-9-]+\\.html(#.*)?$/.test(x)){var y=u(x);if(y){e.preventDefault();location.href=y}}},true);"
        "})();</script>" % mappa_js
    )

    org = {
        "@context": "https://schema.org", "@type": "ProfessionalService", "@id": SITO + "/#azienda",
        "name": "Studio Galilei", "legalName": "Studio Galilei Srl", "url": SITO + "/",
        "logo": SITO + "/icon.svg", "image": SITO + "/icon.svg",
        "description": "Gestionali e software su misura con l'intelligenza artificiale per le aziende, con un team "
                       "che li segue nel tempo e la finanza agevolata.",
        "telephone": "+39 371 116 9430", "email": "dramane@studiogalilei.com", "vatID": "IT05642810260",
        "address": {"@type": "PostalAddress", "streetAddress": "Via Francesco Baracca 81", "postalCode": "31035",
                    "addressLocality": "Crocetta del Montello", "addressRegion": "TV", "addressCountry": "IT"},
        "areaServed": "IT", "knowsLanguage": ["it", "en"],
        "knowsAbout": ["gestionali su misura", "software su misura", "intelligenza artificiale per le aziende",
                       "automazione dei processi", "integrazione software", "finanza agevolata"],
    }

    stat = {}
    for k, p in P.items():
        en = k.startswith("en-")
        gemella = k[3:] if en else "en-" + k
        url = SITO + mappa[k]
        p = stacca(p)
        for chiave in sorted(I, key=len, reverse=True):
            tipo, v = I[chiave]
            if tipo == "css":
                p = re.sub(r"<style([^>]*)>img/%s</style>" % re.escape(chiave),
                           lambda x: '<link rel="stylesheet"%s href="%s">' % (x.group(1), v), p)
            p = p.replace("img/" + chiave, v)
        # la guida PDF si scarica dal suo file
        p = re.sub(r"function getPdf\(\)\{var el=document\.getElementById\('sgz'\).*?return r\.blob\(\)\}\)\}\)\}",
                   lambda _: "function getPdf(){return fetch('%s').then(function(r){if(!r.ok)throw 0;return r.blob()})}" % pdf,
                   p, flags=re.S)
        assert "getElementById('sgz')" not in p, ("getPdf non riconosciuto", k)
        assert "img/" not in re.sub(r"<script\b.*?</script>", "", p, flags=re.S) or not re.search(r">/sito/a/[0-9a-f]+\.css<", p), ("foglio di stile non collegato", k)
        # il modulo «Diventa partner» nel file non invia (anteprima): online va alla mail del team
        if 'id="pform"' in p:
            T = PARTNER_EN if en else PARTNER_IT
            p, n = re.subn(r"msg\.textContent = ok \? '(?:[^'\\]|\\.)*' : ('(?:[^'\\]|\\.)*');",
                           lambda x: INVIA_PARTNER % (x.group(1), json.dumps(T)), p)
            assert n == 1, ("modulo partner non riconosciuto", k)
        # la lingua nel menu laterale, in fondo all'elenco delle voci (Dre, 21/12: «lascialo nel coso laterale, insieme all'elenco»)
        it_k, en_k = (gemella, k) if en else (k, gemella)
        lingua = ('<div class="nv-lingua"><span>%s</span><span class="nv-lsw">'
                  '<a href="%s" data-lang="it" hreflang="it" lang="it"%s>Italiano</a>'
                  '<a href="%s" data-lang="en" hreflang="en" lang="en"%s>English</a></span></div>') % (
            "Language" if en else "Lingua", it_k, "" if en else ' aria-current="true"', en_k, ' aria-current="true"' if en else "")
        i = p.find('id="nvpanel"')
        j = p.find('<div class="nv-cta">', i)
        assert i > 0 and j > 0, ("menu laterale non trovato", k)
        p = p[:j] + lingua + p[j:]
        p = p.replace("</head>", "<style>.nv-lingua{display:flex;align-items:center;justify-content:space-between;min-height:56px;"
                      "border-bottom:1px solid var(--line);font-size:17px;color:var(--ink)}"
                      ".nv-lsw{display:inline-flex;gap:2px;padding:3px;border-radius:99px;background:#F1F3FA}"
                      ".nv-lsw a{padding:7px 13px;border-radius:99px;font-size:14px;font-weight:600;color:var(--soft);text-decoration:none}"
                      ".nv-lsw a[aria-current]{background:#fff;color:#0521AC;box-shadow:0 1px 4px rgba(10,10,26,.12);pointer-events:none}"
                      ".nv-lsw a:hover{color:#0521AC}</style>\n</head>", 1)
        # link interni con l'indirizzo vero (li leggono anche i motori di ricerca)
        p = re.sub(r'href="([a-z0-9-]+\.html)(#[^"]*)?"',
                   lambda x: 'href="%s%s"' % (mappa[x.group(1)], x.group(2) or "") if x.group(1) in mappa else x.group(0), p)

        # titolo e descrizione
        if k in TITOLI:
            p = re.sub(r"<title>.*?</title>", "<title>%s</title>" % html.escape(TITOLI[k], quote=False), p, count=1, flags=re.S)
        titolo = testo(re.search(r"<title>(.*?)</title>", p, re.S).group(1))
        dm = re.search(r'<meta name="description" content="([^"]*)"', p)
        if dm:
            desc = html.unescape(dm.group(1))
        else:
            assert k in DESCRIZIONI, ("manca la descrizione di", k)
            desc = DESCRIZIONI[k]
            p = p.replace("</title>", '</title>\n<meta name="description" content="%s">' % html.escape(desc), 1)

        schede = [org]
        gia = 'application/ld+json' in p  # le guide hanno gia' le loro schede: niente doppioni
        fm = re.search(r'<section[^>]*id="faq".*?</section>', p, re.S)  # solo la sezione Domande, non i menu
        domande = re.findall(r"<details[^>]*>\s*<summary[^>]*>(.*?)</summary>(.*?)</details>", fm.group(0), re.S) if fm and not gia else []
        if domande:
            schede.append({"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": "en" if en else "it",
                           "mainEntity": [{"@type": "Question", "name": testo(q),
                                           "acceptedAnswer": {"@type": "Answer", "text": testo(a)}} for q, a in domande]})
        if "guida-" in k and not gia:
            h1 = re.search(r"<h1[^>]*>(.*?)</h1>", p, re.S)
            schede.append({"@context": "https://schema.org", "@type": "Article",
                           "headline": testo(h1.group(1)) if h1 else titolo, "description": desc,
                           "inLanguage": "en" if en else "it", "mainEntityOfPage": url,
                           "author": {"@id": SITO + "/#azienda"}, "publisher": {"@id": SITO + "/#azienda"}})
        url_it = SITO + mappa[gemella if en else k]
        url_en = SITO + mappa[k if en else gemella]
        seo = "\n".join([
            '<link rel="canonical" href="%s">' % url,
            '<link rel="alternate" hreflang="it" href="%s">' % url_it,
            '<link rel="alternate" hreflang="en" href="%s">' % url_en,
            '<link rel="alternate" hreflang="x-default" href="%s">' % url_it,
            '<meta property="og:type" content="%s">' % ("article" if "guida-" in k else "website"),
            '<meta property="og:site_name" content="Studio Galilei">',
            '<meta property="og:locale" content="%s">' % ("en_GB" if en else "it_IT"),
            '<meta property="og:title" content="%s">' % html.escape(titolo),
            '<meta property="og:description" content="%s">' % html.escape(desc),
            '<meta property="og:url" content="%s">' % url,
            '<meta name="twitter:card" content="summary">',
            '<meta name="robots" content="index, follow, max-image-preview:large">',
        ] + ['<script type="application/ld+json">%s</script>' % json.dumps(x, ensure_ascii=False).replace("</", "<\\/")
             for x in schede])
        sm = re.search(r'"settore": "([^"]+)"', p)
        pagina = {"en": en, **({"settore": sm.group(1)} if sm else {})}
        seo += '\n<script>window.SG_PAGE=%s</script><script src="%s" defer></script>' % (json.dumps(pagina, ensure_ascii=False), prenota)
        p = p.replace("<head>", "<head>" + testa, 1)
        p = p.replace("</head>", seo + "\n</head>", 1)
        p = calendario.sistema(p, k)
        with open(os.path.join(PAGINE_DIR, k), "w", encoding="utf-8") as f:
            f.write(p)
        stat[k] = len(p.encode())

    # elenco delle pagine per proxy.ts
    voci = ",\n".join('  "%s": "%s"' % (mappa[k], k) for k in sorted(P, key=lambda x: mappa[x]))
    with open(os.path.join(RADICE, "lib", "sito-pagine.ts"), "w", encoding="utf-8") as f:
        f.write("// Generato da scripts/sito-web.py: indirizzo -> file in public/sito-pagine. Non modificare a mano.\n"
                "export const SITO_PAGINE: Record<string, string> = {\n%s,\n};\n" % voci)

    # sitemap con le due lingue
    righe = []
    for k in sorted(P, key=lambda x: mappa[x]):
        en = k.startswith("en-")
        gemella = k[3:] if en else "en-" + k
        it_, en_ = (gemella, k) if en else (k, gemella)
        righe.append(
            "  <url><loc>%s</loc>\n"
            '    <xhtml:link rel="alternate" hreflang="it" href="%s"/>\n'
            '    <xhtml:link rel="alternate" hreflang="en" href="%s"/>\n'
            '    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>\n'
            "    <priority>%s</priority></url>"
            % (SITO + mappa[k], SITO + mappa[it_], SITO + mappa[en_], SITO + mappa[it_],
               "1.0" if mappa[k] in ("/", "/en") else ("0.3" if "privacy" in k else "0.8")))
    with open(os.path.join(PUBLIC, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
                'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n%s\n</urlset>\n' % "\n".join(righe))
    with open(os.path.join(PUBLIC, "robots.txt"), "w", encoding="utf-8") as f:
        f.write("# Studio Galilei: il sito e' aperto a motori di ricerca e assistenti AI.\nUser-agent: *\nAllow: /\n"
                "Disallow: /desk\nDisallow: /clara/\nDisallow: /api/\nDisallow: /sito-pagine/\n\n"
                "Sitemap: %s/sitemap.xml\n" % SITO)

    # llms.txt: il riassunto per gli assistenti AI (GEO)
    def voce(k):
        t = re.search(r"<title>(.*?)</title>", open(os.path.join(PAGINE_DIR, k), encoding="utf-8").read(), re.S)
        return "- [%s](%s%s)" % (testo(t.group(1)).replace(", Studio Galilei", ""), SITO, mappa[k])
    it_pag = sorted(k for k in P if not k.startswith("en-"))
    settori = [k for k in it_pag if k not in ("index.html", "partner.html", "privacy.html") and not k.startswith("guida-")]
    guide = [k for k in it_pag if k.startswith("guida-")]
    with open(os.path.join(PUBLIC, "llms.txt"), "w", encoding="utf-8") as f:
        f.write(
            "# Studio Galilei\n\n"
            "> Studio Galilei Srl (Crocetta del Montello, Treviso) progetta, sviluppa e segue nel tempo gestionali e "
            "software su misura con l'intelligenza artificiale per le aziende italiane. Collega i software già in uso, "
            "coordina il lavoro tra reparti e affianca la finanza agevolata (bandi e finanziamenti). Il codice e i dati "
            "restano al cliente e il sistema non è legato a un solo fornitore di AI.\n\n"
            "La prima ora di analisi è gratuita e online. Contatti: dramane@studiogalilei.com, +39 371 116 9430.\n\n"
            "## Pagine principali\n\n%s\n%s\n\n## Gestionali per settore\n\n%s\n\n## Guide\n\n%s\n\n"
            "## English\n\n- [Home in English](%s/en)\n- [Partner agencies](%s/en/partner)\n"
            % (voce("index.html"), voce("partner.html"), "\n".join(voce(k) for k in settori),
               "\n".join(voce(k) for k in guide), SITO, SITO))

    print(len(P), "pagine; la più pesante", max(stat.values()), "byte; home", stat["index.html"], "byte")
    print(len(scritti), "file in sito/a,", sum(scritti.values()), "byte")


if __name__ == "__main__":
    main(sys.argv[1])
