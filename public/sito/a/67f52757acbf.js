/* La finestra «Prenota» del sito (Dre, 21/12/2026: «non deve portare fuori dal sito né rimandare al modulo
   in fondo: si apre una roba dove il tipo seleziona subito, lascia le info e via»).
   Ogni bottone che porta al modulo (#contatti) o al calendario apre questa finestra sopra la pagina:
   1. un tocco su quante persone lavorano in azienda, 2. nome, azienda, telefono, mail, 3. il calendario.
   Il lead va nel foglio Lead e nella mail come quelli delle landing (/api/lead-settore).
   L'indirizzo del calendario sta solo qui: SG_CAL. */
(function () {
  var CAL = 'https://calendly.com/matteo-studiogalilei/30min';
  window.SG_CAL = CAL;
  var PG = window.SG_PAGE || {};
  var EN = PG.en || location.pathname === '/en' || location.pathname.indexOf('/en/') === 0;
  var T = EN ? {
    title: 'Book your free hour of analysis',
    sub: 'Online, with our team. We look at how you work today and where time can be saved.',
    q: 'How many people work in your company?',
    size: ['1 to 5', '6 to 15', '16 to 50', 'More than 50'],
    nome: 'Full name', azienda: 'Company', telefono: 'Phone', email: 'Email',
    next: 'Pick a time', back: 'Back', sending: 'One moment',
    priv: 'We only use your details to get in touch with you.',
    check: 'Check the fields in red.',
    thanks: 'Thank you', pick: ', pick the time that suits you.',
    done: 'Done, the meeting is booked. You will get an email confirmation with the call link.',
    open: 'Calendar not loading? Open it here', close: 'Close', step: 'Step ', of: ' of 3'
  } : {
    title: 'Prenota la tua ora di analisi gratuita',
    sub: 'Online, con il nostro team. Guardiamo come lavori oggi e dove si recupera tempo.',
    q: 'Quante persone lavorano nella tua azienda?',
    size: ['Da 1 a 5', 'Da 6 a 15', 'Da 16 a 50', 'Più di 50'],
    nome: 'Nome e cognome', azienda: 'Azienda', telefono: 'Telefono', email: 'Email',
    next: "Scegli l'orario", back: 'Indietro', sending: 'Un attimo',
    priv: 'Usiamo i tuoi dati solo per ricontattarti.',
    check: 'Controlla i campi in rosso.',
    thanks: 'Grazie', pick: ", scegli l'orario che ti va meglio.",
    done: "Fatto, l'appuntamento è fissato. Ti arriva la conferma per mail con il link della call.",
    open: 'Il calendario non si apre? Aprilo qui', close: 'Chiudi', step: 'Passo ', of: ' di 3'
  };

  var css = '.sgp{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,12,30,.48);opacity:0;transition:opacity .2s ease;font-family:inherit}' +
    '.sgp.on{opacity:1}' +
    '.sgp-box:focus{outline:0}' +
    '.sgp-box{position:relative;width:100%;max-width:520px;max-height:calc(100vh - 40px);overflow:auto;background:#fff;border-radius:24px;padding:32px;box-shadow:0 30px 80px -20px rgba(5,33,172,.45);transform:translateY(12px) scale(.98);transition:transform .25s cubic-bezier(.2,.8,.2,1),max-width .25s ease;color:#0A0A1A;text-align:left}' +
    '.sgp.on .sgp-box{transform:none}' +
    '.sgp-box.cal{max-width:760px}' +
    '.sgp-x{position:absolute;top:14px;right:14px;width:38px;height:38px;border-radius:50%;border:0;background:#F1F3FA;color:#0A0A1A;font-size:22px;line-height:1;cursor:pointer;display:grid;place-items:center}' +
    '.sgp-x:hover{background:#E4E8F5}' +
    '.sgp-st{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#002BFF}' +
    '.sgp h2{font-family:Sora,inherit;font-size:24px;font-weight:600;letter-spacing:-.02em;line-height:1.2;margin:8px 40px 8px 0;color:#0A0A1A}' +
    '.sgp p.sgp-sub{font-size:15px;line-height:1.55;color:#55597A;margin:0 0 22px}' +
    '.sgp h3{font-size:16px;font-weight:700;margin:0 0 12px;color:#0A0A1A}' +
    '.sgp-ch{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.sgp-ch button{font:inherit;font-size:15px;font-weight:600;color:#0A0A1A;background:#fff;border:1.5px solid #E1E5F2;border-radius:14px;padding:16px 12px;cursor:pointer;transition:border-color .15s,background .15s}' +
    '.sgp-ch button:hover,.sgp-ch button:focus-visible{border-color:#002BFF;background:#F3F5FF;outline:0}' +
    '.sgp-ch button[aria-pressed=true]{border-color:#002BFF;background:#EEF1FF;color:#0521AC}' +
    '.sgp form{display:grid;gap:12px}' +
    '.sgp label{display:grid;gap:6px;font-size:13.5px;font-weight:600;color:#33364F}' +
    '.sgp input{font:inherit;font-size:16px;padding:13px 14px;border:1.5px solid #E1E5F2;border-radius:12px;color:#0A0A1A;background:#fff;width:100%;box-sizing:border-box}' +
    '.sgp input:focus{outline:0;border-color:#002BFF;box-shadow:0 0 0 4px rgba(0,43,255,.1)}' +
    '.sgp input[aria-invalid=true]{border-color:#D93A2B}' +
    '.sgp-go{font:inherit;font-size:16px;font-weight:700;color:#fff;border:0;border-radius:99px;padding:15px 22px;margin-top:6px;cursor:pointer;background:linear-gradient(180deg,#2F5BFF,#0B2FD8);box-shadow:0 10px 24px -10px rgba(11,47,216,.7)}' +
    '.sgp-go:disabled{opacity:.6;cursor:default}' +
    '.sgp-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:4px}' +
    '.sgp-bk{font:inherit;font-size:14px;color:#55597A;background:none;border:0;padding:6px 0;cursor:pointer;text-decoration:underline}' +
    '.sgp-pv,.sgp-msg{font-size:12.5px;color:#8A8EA8;margin:0}' +
    '.sgp-msg{color:#B4302A;font-weight:600}' +
    '.sgp-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.sgp iframe{display:block;width:100%;height:660px;border:0;border-radius:14px;margin-top:4px}' +
    '.sgp-op{display:block;text-align:center;font-size:13px;color:#55597A;margin-top:10px}' +
    '@media (max-width:600px){.sgp{padding:0;align-items:flex-end}.sgp-box,.sgp-box.cal{max-width:none;max-height:94vh;border-radius:22px 22px 0 0;padding:26px 20px 22px;transform:translateY(40px)}' +
    '.sgp h2{font-size:21px}.sgp iframe{height:calc(94vh - 150px);min-height:520px}}' +
    '@media (prefers-reduced-motion:reduce){.sgp,.sgp-box{transition:none}}';

  var el, box, prima, scelta = '', dati = {};
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }

  function monta() {
    if (el) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div'); el.className = 'sgp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T.title);
    el.innerHTML = '<div class="sgp-box"><button class="sgp-x" type="button" aria-label="' + T.close + '">&times;</button><div class="sgp-in"></div></div>';
    box = el.querySelector('.sgp-box'); box.tabIndex = -1;
    el.addEventListener('click', function (e) { if (e.target === el) chiudi() });
    el.querySelector('.sgp-x').addEventListener('click', chiudi);
    document.addEventListener('keydown', function (e) {
      if (!el.classList.contains('on')) return;
      if (e.key === 'Escape') chiudi();
      if (e.key === 'Tab') { // il fuoco resta dentro la finestra
        var f = box.querySelectorAll('button,input,a[href],iframe'); if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
      }
    });
    document.body.appendChild(el);
  }

  function testa(n) { return '<div class="sgp-st">' + T.step + n + T.of + '</div><h2>' + T.title + '</h2>' }

  function passo1() {
    box.classList.remove('cal');
    box.querySelector('.sgp-in').innerHTML = testa(1) + '<p class="sgp-sub">' + T.sub + '</p><h3>' + T.q + '</h3><div class="sgp-ch">' +
      T.size.map(function (s) { return '<button type="button" aria-pressed="' + (s === scelta) + '">' + s + '</button>' }).join('') + '</div>';
    box.querySelectorAll('.sgp-ch button').forEach(function (b) {
      b.addEventListener('click', function () { scelta = b.textContent; passo2() });
    });
    box.focus();
  }

  function campo(n, tipo, ac) {
    return '<label>' + T[n] + '<input name="' + n + '" type="' + tipo + '" autocomplete="' + ac + '" required value="' + esc(dati[n] || '') + '"></label>';
  }

  function passo2() {
    box.classList.remove('cal');
    box.querySelector('.sgp-in').innerHTML = testa(2) + '<p class="sgp-sub">' + scelta + '. ' + T.priv + '</p><form novalidate>' +
      campo('nome', 'text', 'name') + campo('azienda', 'text', 'organization') + campo('telefono', 'tel', 'tel') + campo('email', 'email', 'email') +
      '<label class="sgp-hp" aria-hidden="true">Sito<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<p class="sgp-msg" role="status"></p><button class="sgp-go" type="submit">' + T.next + '</button>' +
      '<div class="sgp-row"><button class="sgp-bk" type="button">' + T.back + '</button><p class="sgp-pv"></p></div></form>';
    var f = box.querySelector('form'), msg = box.querySelector('.sgp-msg'), btn = box.querySelector('.sgp-go');
    box.querySelector('.sgp-bk').addEventListener('click', passo1);
    f.querySelector('input').focus();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      f.querySelectorAll('input[required]').forEach(function (i) {
        var v = i.value.trim();
        var ko = !v || (i.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) || (i.type === 'tel' && v.replace(/\D/g, '').length < 6);
        i.setAttribute('aria-invalid', ko ? 'true' : 'false'); if (ko && !bad) bad = i;
        dati[i.name] = v;
      });
      if (bad) { msg.textContent = T.check; bad.focus(); return }
      var d = { settore: PG.settore || 'Sito', pagina: document.title, lingua: EN ? 'en' : 'it', persone: scelta, modulo: 'finestra',
        nome: dati.nome, azienda: dati.azienda, telefono: dati.telefono, email: dati.email, website: f.website.value };
      try { var q = new URLSearchParams(location.search); ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach(function (k) { if (q.get(k)) d[k] = q.get(k) }) } catch (_) {}
      btn.disabled = true; btn.textContent = T.sending; msg.textContent = '';
      var vai = function () { passo3() };
      // il calendario si apre comunque: chi vuole prenotare non deve aspettare il foglio
      fetch('/api/lead-settore', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().catch(function () { return {} }) })
        .then(function (j) { if (!j.ok) console.error('lead non salvato') }, function () { console.error('lead non inviato') });
      try { window.dataLayer && window.dataLayer.push({ event: 'lead_finestra', settore: d.settore }) } catch (_) {}
      setTimeout(vai, 250);
    });
  }

  function passo3() {
    box.classList.add('cal');
    var nome = (dati.nome || '').split(' ')[0];
    var src = (window.SG_CAL || CAL) + '?hide_gdpr_banner=1&hide_event_type_details=1&primary_color=0521ac&embed_type=Inline&embed_domain=' +
      location.hostname + '&name=' + encodeURIComponent(dati.nome || '') + '&email=' + encodeURIComponent(dati.email || '');
    box.querySelector('.sgp-in').innerHTML = testa(3).replace('<h2>' + T.title + '</h2>', '<h2 id="sgp-t">' + T.thanks + (nome ? ' ' + esc(nome) : '') + T.pick + '</h2>') +
      '<iframe title="Calendly" src="' + esc(src) + '"></iframe><a class="sgp-op" href="' + esc(src) + '" target="_blank" rel="noopener">' + T.open + '</a>';
    box.scrollTop = 0;
  }

  window.addEventListener('message', function (ev) {
    if (ev.origin !== 'https://calendly.com' || !ev.data || ev.data.event !== 'calendly.event_scheduled' || !el) return;
    var h = document.getElementById('sgp-t'); if (h) h.textContent = T.done;
    try { window.dataLayer && window.dataLayer.push({ event: 'call_prenotata', settore: PG.settore || 'Sito' }) } catch (_) {}
  });

  function apri() {
    monta();
    prima = document.activeElement;
    document.documentElement.style.overflow = 'hidden';
    passo1();
    requestAnimationFrame(function () { el.classList.add('on') });
  }
  function chiudi() {
    el.classList.remove('on');
    document.documentElement.style.overflow = '';
    setTimeout(function () { if (!el.classList.contains('on')) box.querySelector('.sgp-in').innerHTML = '' }, 250);
    if (prima && prima.focus) prima.focus();
  }
  window.sgPrenota = apri;

  // i bottoni: tutto quello che porta al modulo o al calendario apre la finestra (prima degli altri gestori)
  window.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/#contatti$/.test(h) || (/calendly\.com\//.test(h) && !/calendly\.com\/legal/.test(h) && !a.classList.contains('sgp-op') && !a.closest('.lp-fcard'))) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); e.stopPropagation(); apri();
    }
  }, true);
})();
