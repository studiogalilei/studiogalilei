/* Le domande veloci dopo la prenotazione (Dre, 23/12/2026: «dopo che uno ha lasciato le info e ha prenotato la call, che
   appaia un pop-up in automatico che gli raccolga un po' di altre info, in modo proprio quick»).
   Si aprono da sole quando Cal.com conferma: una domanda alla volta, un tocco e si va avanti, si possono saltare.
   Al massimo quattro, e mai una cosa che ha gia' scritto nel modulo. Ogni tocco si salva subito (funzione
   sito-prenotazione su Supabase) e compare nella scheda del lead nel Desk.
   Le usano la finestra «Prenota» e i moduli delle landing (scripts/prenota.js) e la landing Touris (scripts/touris-landing.py).
   I codici (titolare, p5...) sono gli stessi di supabase/functions/sito-prenotazione/regole.ts nel repo del Desk. */
(function () {
  if (window.sgDomande) return;
  var DOVE = 'https://tqssfcuzezlczfceqsmk.supabase.co/functions/v1/sito-prenotazione';
  var MAX = 4;

  var D = {
    it: {
      sopra: 'La call è fissata', titolo: 'Domande veloci per preparare la call', salta: 'Salta', indietro: 'Indietro', chiudi: 'Chiudi',
      grazie: 'Grazie, siamo pronti', arriva: 'Ti arriva la conferma per mail con il link della call.', ci: 'Ci vediamo ', alle: ' alle ',
      ruolo: ['Che ruolo hai in azienda?', { titolare: 'Titolare o socio', responsabile: 'Responsabile operativo', ufficio: 'Ufficio o amministrazione', altro: 'Altro' }],
      persone: ['Quante persone lavorano in azienda?', { p5: 'Da 1 a 5', p15: 'Da 6 a 15', p50: 'Da 16 a 50', p51: 'Più di 50' }],
      partenze: ['Quante partenze gestite al giorno in alta stagione?', { a4: 'Da 1 a 4', a15: 'Da 5 a 15', a40: 'Da 16 a 40', a41: 'Più di 40' }],
      tempo: ['Cosa vi fa perdere più tempo?', { preventivi: 'Preventivi e offerte', organizzare: 'Organizzare lavori e persone', copiare: 'Ricopiare gli stessi dati', documenti: 'Documenti e fatture', tutto: "Un po' tutto" }],
      tempoTour: ['Cosa vi fa perdere più tempo?', { liste: 'Preparare e mandare le liste', autisti: 'Organizzare autisti e mezzi', clienti: 'Avvisare i clienti', preventivi: 'Preventivi e offerte', tutto: "Un po' tutto" }],
      strumenti: ['Con cosa lavorate oggi?', { carta: 'Carta ed Excel', whatsapp: 'WhatsApp e telefono', gestionale: 'Un gestionale', tanti: 'Più programmi separati' }],
      quando: ['Quando vorresti partire?', { subito: 'Il prima possibile', tre: 'Entro tre mesi', avanti: 'Più avanti', capire: 'Per ora voglio capire' }]
    },
    en: {
      sopra: 'Your call is booked', titolo: 'Quick questions to prepare the call', salta: 'Skip', indietro: 'Back', chiudi: 'Close',
      grazie: 'Thank you, we are ready', arriva: 'You will get an email confirmation with the call link.', ci: 'See you on ', alle: ' at ',
      ruolo: ['What is your role in the company?', { titolare: 'Owner or partner', responsabile: 'Operations manager', ufficio: 'Office or administration', altro: 'Other' }],
      persone: ['How many people work in your company?', { p5: '1 to 5', p15: '6 to 15', p50: '16 to 50', p51: 'More than 50' }],
      partenze: ['How many departures do you run per day in high season?', { a4: '1 to 4', a15: '5 to 15', a40: '16 to 40', a41: 'More than 40' }],
      tempo: ['What takes up most of your time?', { preventivi: 'Quotes and proposals', organizzare: 'Scheduling jobs and people', copiare: 'Copying the same data', documenti: 'Documents and invoices', tutto: 'A bit of everything' }],
      tempoTour: ['What takes up most of your time?', { liste: 'Preparing and sending lists', autisti: 'Scheduling drivers and vehicles', clienti: 'Updating customers', preventivi: 'Quotes and proposals', tutto: 'A bit of everything' }],
      strumenti: ['What do you work with today?', { carta: 'Paper and Excel', whatsapp: 'WhatsApp and phone', gestionale: 'A management software', tanti: 'Several separate tools' }],
      quando: ['When would you like to start?', { subito: 'As soon as possible', tre: 'Within three months', avanti: 'Later on', capire: 'Just exploring for now' }]
    }
  };

  var css = '.sgd{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,12,30,.55);opacity:0;transition:opacity .2s ease;font-family:inherit}' +
    '.sgd.on{opacity:1}.sgd *{box-sizing:border-box}' +
    '.sgd-box{position:relative;width:100%;max-width:480px;max-height:calc(100vh - 40px);overflow:auto;background:#fff;color:#0A0A1A;border-radius:22px;padding:34px 28px 20px;text-align:left;box-shadow:0 30px 80px -20px rgba(5,33,172,.45);transform:translateY(12px);transition:transform .25s cubic-bezier(.2,.8,.2,1)}' +
    '.sgd.on .sgd-box{transform:none}.sgd-box:focus{outline:0}' +
    '.sgd-bar{position:absolute;top:0;left:0;right:0;height:5px;background:#E6E9F5}' +
    '.sgd-bar i{display:block;height:100%;width:100%;background:#0521AC;transform-origin:left;transform:scaleX(0);transition:transform .35s cubic-bezier(.2,.8,.2,1)}' +
    '.sgd p.sgd-su{display:flex;align-items:center;gap:7px;margin:0 0 6px;font-size:14px;line-height:1.4;font-weight:700;color:#157A3C}' +
    '.sgd p.sgd-t{margin:0 0 20px;font-size:15px;line-height:1.5;color:#33364F}' +
    '.sgd h2{margin:0 0 14px;font-size:22px;line-height:1.25;font-weight:700;letter-spacing:-.01em;color:#0A0A1A;text-align:left}' +
    '.sgd-o{display:grid;gap:8px}' +
    '.sgd-o button{font:inherit;font-size:16px;font-weight:600;text-align:left;color:#0A0A1A;background:#fff;border:1.5px solid #D9DEEE;border-radius:12px;min-height:50px;padding:12px 16px;cursor:pointer;transition:border-color .15s,background .15s}' +
    '.sgd-o button:hover,.sgd-o button:focus-visible{border-color:#0521AC;background:#F3F5FF;outline:0}' +
    '.sgd-o button.si{border-color:#0521AC;background:#0521AC;color:#fff}' +
    '.sgd-g{display:flex;justify-content:space-between;margin-top:10px;min-height:44px}' +
    '.sgd-g button{font:inherit;font-size:15px;font-weight:600;color:#33364F;background:none;border:0;padding:10px 2px;min-height:44px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.sgd-ok{display:block;width:100%;font:inherit;font-size:16px;font-weight:700;color:#fff;background:#0521AC;border:0;border-radius:99px;min-height:50px;margin:6px 0 10px;cursor:pointer}' +
    '@media (max-width:600px){.sgd{padding:0;align-items:flex-end}.sgd-box{max-width:none;max-height:92vh;border-radius:22px 22px 0 0;padding:30px 20px calc(14px + env(safe-area-inset-bottom));transform:translateY(40px)}}' +
    '@media (prefers-reduced-motion:reduce){.sgd,.sgd-box,.sgd-bar i{transition:none}}';

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16)), s = '';
    for (var i = 0; i < 16; i++) s += (b[i] + 256).toString(16).slice(1) + (i === 3 || i === 5 || i === 7 || i === 9 ? '-' : '');
    return s;
  }

  /* d: { nome, azienda, telefono, email } dal modulo, call_il (l'ora prenotata), sa: le chiavi che il modulo ha gia'
     chiesto, tour: vero per i tour operator, en: vero in inglese */
  var aperta = false;
  window.sgDomande = function (d) {
    if (aperta || !d || !d.email) return;
    aperta = true;
    var T = d.en ? D.en : D.it, sa = d.sa || [], risposte = {}, n = 0;
    var lista = ['ruolo', d.tour ? 'partenze' : 'persone', 'tempo', 'strumenti', 'quando'].filter(function (k) { return sa.indexOf(k) < 0 }).slice(0, MAX);
    var base = { id: uuid(), email: d.email, nome: d.nome || '', azienda: d.azienda || '', telefono: d.telefono || '', call_il: d.call_il || '', pagina: location.pathname };

    // una alla volta e in ordine; se la rete cade, la risposta dopo si porta dietro anche quelle prima
    var coda = Promise.resolve();
    function manda() {
      var corpo = JSON.stringify(Object.assign({}, base, { risposte: risposte }));
      coda = coda.then(function () {
        return fetch(DOVE, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: corpo })
          .then(function (r) { if (!r.ok) console.error('risposte non salvate', r.status) }, function () { console.error('risposte non inviate') });
      });
    }
    manda(); // la prenotazione resta anche se non risponde a niente

    if (!document.getElementById('sgd-css')) { var st = document.createElement('style'); st.id = 'sgd-css'; st.textContent = css; document.head.appendChild(st) }
    var el = document.createElement('div'); el.className = 'sgd'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T.titolo);
    el.innerHTML = '<div class="sgd-box" tabindex="-1"><div class="sgd-bar"><i></i></div><div class="sgd-in" aria-live="polite"></div></div>';
    var box = el.firstChild, dentro = el.querySelector('.sgd-in'), barra = el.querySelector('.sgd-bar i');
    var prima = document.activeElement, scorre = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.appendChild(el);

    function chiudi() {
      document.removeEventListener('keydown', tasti, true);
      el.classList.remove('on');
      document.documentElement.style.overflow = scorre;
      setTimeout(function () { el.remove(); aperta = false }, 220);
      if (prima && prima.focus) prima.focus();
    }
    // Esc chiude solo questa, non la finestra «Prenota» sotto; Tab resta dentro
    function tasti(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); chiudi() }
      if (e.key === 'Tab') {
        e.stopPropagation();
        var f = box.querySelectorAll('button'), a = f[0], z = f[f.length - 1], qui = document.activeElement;
        if (e.shiftKey && (qui === a || qui === box)) { e.preventDefault(); z.focus() }
        else if (!e.shiftKey && (qui === z || !box.contains(qui))) { e.preventDefault(); a.focus() }
      }
    }
    document.addEventListener('keydown', tasti, true);

    function bottone(testo, classe, fai) { var b = document.createElement('button'); b.type = 'button'; b.textContent = testo; if (classe) b.className = classe; b.addEventListener('click', fai); return b }
    function riga(tag, classe, testo) { var x = document.createElement(tag); if (classe) x.className = classe; x.textContent = testo; return x }

    function mostra() {
      if (n >= lista.length) return fine();
      var k = lista[n], q = T[k === 'tempo' && d.tour ? 'tempoTour' : k], fermo = false;
      dentro.textContent = '';
      dentro.appendChild(riga('p', 'sgd-su', '✓ ' + T.sopra));
      dentro.appendChild(riga('p', 'sgd-t', T.titolo));
      dentro.appendChild(riga('h2', '', q[0]));
      var o = document.createElement('div'); o.className = 'sgd-o';
      Object.keys(q[1]).forEach(function (c) {
        o.appendChild(bottone(q[1][c], risposte[k] === c ? 'si' : '', function () {
          if (fermo) return; fermo = true;
          for (var i = 0; i < o.children.length; i++) o.children[i].className = '';
          this.className = 'si'; risposte[k] = c; manda();
          setTimeout(function () { n++; mostra() }, 180);
        }));
      });
      dentro.appendChild(o);
      var g = document.createElement('div'); g.className = 'sgd-g';
      g.appendChild(n ? bottone(T.indietro, '', function () { n--; mostra() }) : document.createElement('span'));
      g.appendChild(bottone(T.salta, '', function () { n++; mostra() }));
      dentro.appendChild(g);
      barra.style.transform = 'scaleX(' + (n + 1) / (lista.length + 1) + ')';
      box.scrollTop = 0; box.focus({ preventScroll: true });
    }

    function fine() {
      dentro.textContent = '';
      barra.style.transform = 'scaleX(1)';
      dentro.appendChild(riga('p', 'sgd-su', '✓ ' + T.sopra));
      dentro.appendChild(riga('h2', '', T.grazie));
      var t = new Date(d.call_il || ''), l = d.en ? 'en-GB' : 'it-IT', dove = '';
      if (!isNaN(t)) dove = T.ci + t.toLocaleDateString(l, { weekday: 'long', day: 'numeric', month: 'long' }) + T.alle + t.toLocaleTimeString(l, { hour: '2-digit', minute: '2-digit' }) + '. ';
      dentro.appendChild(riga('p', 'sgd-t', dove + T.arriva));
      var b = bottone(T.chiudi, 'sgd-ok', chiudi); dentro.appendChild(b); b.focus({ preventScroll: true });
      try { (window.dataLayer = window.dataLayer || []).push({ event: 'domande_finite', risposte: Object.keys(risposte).length }) } catch (_) {}
    }

    mostra();
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on') }) });
  };
})();
