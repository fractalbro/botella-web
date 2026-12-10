/* Botella · web. Sin librerías. El mismo mundo que la app: un mar de noche en fotos reales, la voz y una sola acción.
   Un solo bucle de scroll que solo trabaja cuando hace falta. Con "reducir movimiento" todo
   aparece ya en su estado final. */
(() => {
  const CFG = window.BOTELLA || {};
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('botella-web-' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('botella-web-' + k, JSON.stringify(v)); } catch (e) {} } };
  document.documentElement.classList.add('js');

  const qs = new URLSearchParams(location.search);
  const ref = (qs.get('de') || qs.get('r') || '').slice(0, 40);
  if (ref) store.set('ref', ref);
  const source = (qs.get('utm_source') || qs.get('src') || (document.referrer ? new URL(document.referrer).hostname : '') || '').slice(0, 40);

  /* ---------- iconos: un solo trazo, como en la app ---------- */
  const IC = {
    play: '<svg class="fill" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg class="fill" viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>',
    key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/></svg>',
    tide: '<svg viewBox="0 0 24 24"><path d="M2 9q2.5-3 5 0t5 0 5 0 5 0M2 15q2.5-3 5 0t5 0 5 0 5 0"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    gift: '<svg viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-6-4-6-1.5S10 9 12 9zm0 0c1.5-3.5 6-4 6-1.5S14 9 12 9z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.5 7-12a7 7 0 00-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
    adult: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 9.5l1.5-1V16M14.5 12.2a1.9 1.9 0 110-3.7 1.9 1.9 0 010 3.7zm0 0a2 2 0 110 3.8 2 2 0 010-3.8z"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>'
  };
  const ico = (n) => IC[n] || '';
  const paintIcons = (root = document) => root.querySelectorAll('[data-ico]').forEach(n => { if (!n.firstChild) n.innerHTML = ico(n.dataset.ico); });
  paintIcons();

  /* ---------- la noche dibujada del cierre: cielo, luna y mar, quietos ---------- */
  const sea = (svg, o = {}) => {
    if (!svg) return;
    const r0 = svg.getBoundingClientRect(); const W = Math.max(320, Math.round(r0.width)), H = Math.max(400, Math.round(r0.height));
    const hz = o.hz ?? .5, y0 = H * hz, id = svg.id;
    let s = 11; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none');
    let h = `<defs><linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05121F"/><stop offset="${hz}" stop-color="#0A2238"/><stop offset="1" stop-color="#03101C"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id}-s)"/>`;
    const stars = Math.round(W * y0 / 3200);
    for (let i = 0; i < stars; i++) h += `<circle cx="${(rnd() * W).toFixed(1)}" cy="${(rnd() * y0 * .95).toFixed(1)}" r="${(rnd() * .8 + .3).toFixed(2)}" fill="#F4EFE7" opacity="${(rnd() * .5 + .15).toFixed(2)}"/>`;
    const mx = W * (o.mx ?? .78), my = H * o.myf, mr = o.mr ?? 16;
    if (W >= 600) h += `<circle cx="${mx}" cy="${my}" r="${mr}" fill="#EAF6F2"/>`;
    for (let i = 0; i < 9; i++) { const yy = y0 + 6 + i * i * 4.5; const w = 36 - i * 2.5 + rnd() * 18; h += `<rect x="${(mx - w / 2 + (rnd() - .5) * 14).toFixed(0)}" y="${yy.toFixed(0)}" width="${w.toFixed(0)}" height="1.2" fill="#EAF6F2" opacity="${(.45 - i * .045).toFixed(2)}"/>`; }
    h += `<rect y="${y0}" width="${W}" height="1" fill="#2A4A63" opacity=".8"/>`;
    const waves = Math.round(W * (H - y0) / 5000);
    for (let i = 0; i < waves; i++) h += `<rect x="${(rnd() * W).toFixed(0)}" y="${(y0 + 6 + rnd() * (H - y0)).toFixed(0)}" width="${(8 + rnd() * 34).toFixed(0)}" height="1" fill="#8FB7CF" opacity="${(.06 + rnd() * .18).toFixed(2)}"/>`;
    svg.innerHTML = h;
  };
  const skies = () => sea($('#sky2'), { hz: .86, mx: .93, myf: .8, mr: 12 });
  skies();
  let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(skies, 150); });

  /* titular: cada palabra en su propia ventana, para subir desde detrás de la línea */
  { const h1 = $('#h1'); let k = 0; const wrap = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true'); const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', k++); wi.textContent = t; w.append(wi); f.append(w); } }); c.replaceWith(f); } else wrap(c); }); }; h1.setAttribute('aria-label', h1.textContent); wrap(h1); }

  /* ---------- voces de ejemplo ---------- */
  const V = [
    { id: 'majo', kind: 'Pregunta', topic: 'la música', chip: 'Música', c: '#FF70A9', secs: 14, q: '¿Qué harías un domingo si nadie en esta ciudad te conociera?', pk: [1, .48, .77, .57, .82, .74, .67, .41, .35, .91, .76, .58, .92, .51, .68, .28, .88, .57, .71, .74, .53, .33, .89, .5, .38, .86, 1, .48] },
    { id: 'leo', kind: 'Confesión', topic: 'el cine', chip: 'Cine', c: '#8E8CFF', secs: 13, q: 'Me mudé a Lima hace tres meses y todavía no tengo con quién ir al cine.', pk: [.67, .42, .32, .41, 1, .48, .49, .29, .59, .6, .53, .39, .4, .16, .6, .49, .4, .39, .44, .41, .67, .55, .61, .52, .4, .3, .42, .18] },
    { id: 'rocio', kind: 'Historia', topic: 'la comida', chip: 'Comida', c: '#FFB061', secs: 15, q: 'Lo más raro que me pasó en una combi.', pk: [.64, .72, .92, .62, .74, .42, .74, .72, .95, .51, .6, .86, .52, .65, .73, .75, .7, .57, .73, .79, .82, .84, 1, .54, .91, .79, .61, .62] },
    { id: 'diego', kind: 'Confesión', topic: 'la tecnología', chip: 'Tecnología', c: '#9FE3B0', secs: 12, q: 'Trabajo desde casa y a veces paso días sin hablar con nadie.', pk: [1, .87, .93, .83, .7, .85, .7, .58, .68, .7, .63, .52, .25, .92, .64, .64, .57, .36, .26, .77, .73, .7, .61, .42, .89, .84, .57, .36] }
  ];
  const fmt = s => `0:${String(Math.max(0, Math.round(s))).padStart(2, '0')}`;
  const bars = (pk) => pk.map((p, k) => `<i style="--h:${Math.round(Math.max(.18, p) * 100)}%;--k:${k}"></i>`).join('');
  const seedBars = (seed, n = 26) => { let r = seed; const a = []; for (let i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; a.push(.25 + r / 233280 * .75); } return a; };
  $$('.chat .wv').forEach(w => w.innerHTML = bars(seedBars(+w.dataset.seed)));

  let sel = 0;
  const topics = $('#topics'), paper = $('#paper');
  topics.innerHTML = V.map((v, i) => `<button class="chip" type="button" aria-pressed="${i === 0}" data-i="${i}"><span class="dot" style="--c:${v.c}"></span>${v.chip}</button>`).join('');
  const showPaper = (i, animate) => {
    sel = i; const v = V[i];
    paper.style.setProperty('--c', v.c);
    $('#paper-m').textContent = `${v.kind} de alguien que ama ${v.topic}`;
    $('#paper-q').textContent = v.q;
    $('#paper-wv').innerHTML = bars(v.pk);
    $('#paper-t').textContent = fmt(v.secs);
    $('#player-l').textContent = `Escuchar: ${v.q} (${fmt(v.secs)})`;
    topics.querySelectorAll('.chip').forEach((c, k) => c.setAttribute('aria-pressed', k === i));
    if (animate && !reduce) { paper.classList.remove('swap'); void paper.offsetWidth; paper.classList.add('swap'); }
  };
  showPaper(0);
  // la tarjeta crema se inclina hacia el puntero (máx. 6°, perspectiva 1000 px), solo con mouse
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    paper.addEventListener('pointermove', e => { const r = paper.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; paper.style.transform = `perspective(1000px) rotateY(${(x * 6).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg)`; });
    paper.addEventListener('pointerleave', () => { paper.style.transform = ''; });
  }
  topics.addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; if (cur) stop(); showPaper(+c.dataset.i, true); });

  /* ---------- un solo reproductor para toda la página ---------- */
  const au = $('#au'); let cur = null, from = null; // from: 'paper' | 'hero' | 'ring'
  const heroBtn = $('.hero [data-play]'), ringBtn = $('.ring-play');
  let actx = null, an = null, freq = null;
  const analyser = () => {
    if (an || !window.AudioContext) return;
    try { actx = new AudioContext(); const src = actx.createMediaElementSource(au); an = actx.createAnalyser(); an.fftSize = 256; src.connect(an); an.connect(actx.destination); freq = new Uint8Array(an.frequencyBinCount); } catch (e) { an = null; }
  };
  const setIcon = (n, name) => { if (n) n.innerHTML = ico(name); };
  const paintPaper = () => {
    if (from !== 'paper') return;
    const v = V[sel], p = au.duration ? au.currentTime / au.duration : 0;
    $$('#paper-wv i').forEach((b, i) => b.classList.toggle('p', i / v.pk.length < p));
    $('#paper-t').textContent = fmt(au.duration ? au.duration - au.currentTime : v.secs);
  };
  const RING_CAP = 'Escucha una botella · 0:13';
  const stop = () => {
    au.pause();
    setIcon($('#player .ico'), 'play'); $('#player').classList.remove('playing'); $('#player-l').textContent = `Escuchar: ${V[sel].q} (${fmt(V[sel].secs)})`; $$('#paper-wv i').forEach(b => b.classList.remove('p')); $('#paper-t').textContent = fmt(V[sel].secs);
    setIcon(heroBtn.querySelector('.ico'), 'play'); heroBtn.classList.remove('on'); heroBtn.querySelector('.listen-t').textContent = 'Escuchar un audio';
    setIcon(ringBtn.querySelector('.ico'), 'play'); ringBtn.classList.remove('live'); ringBtn.setAttribute('aria-label', 'Escuchar una voz de verdad'); $('#ring-cap').textContent = RING_CAP;
    lines.forEach((l, i) => { setLen(l, base[i]); l.classList.remove('lit'); });
    cur = null; from = null;
  };
  const play = (id, src) => {
    if (cur === id && from === src && !au.paused) return stop();
    if (cur) stop();
    analyser(); if (actx && actx.state === 'suspended') actx.resume();
    cur = id; from = src; au.src = `/v/${id}-say.mp3`; au.currentTime = 0;
    au.play().catch(() => stop());
    if (src === 'paper') { setIcon($('#player .ico'), 'pause'); $('#player').classList.add('playing'); $('#player-l').textContent = 'Pausar'; }
    if (src === 'hero') { setIcon(heroBtn.querySelector('.ico'), 'pause'); heroBtn.classList.add('on'); heroBtn.querySelector('.listen-t').textContent = 'Escuchando…'; }
    if (src === 'ring') { setIcon(ringBtn.querySelector('.ico'), 'pause'); ringBtn.classList.add('live'); ringBtn.setAttribute('aria-label', 'Pausar'); ringLoop(); }
  };
  au.addEventListener('timeupdate', () => { paintPaper(); if (from === 'ring') $('#ring-cap').textContent = `Escuchando · ${fmt(au.duration ? au.duration - au.currentTime : 13)}`; });
  au.addEventListener('ended', stop);
  $('#player').addEventListener('click', () => play(V[sel].id, 'paper'));
  heroBtn.addEventListener('click', () => play('majo', 'hero'));
  ringBtn.addEventListener('click', () => play('leo', 'ring'));

  /* ---------- anillo de voz: quieto hasta que suena; al sonar, se enciende con el avance del audio ---------- */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const ring = $('#ring'), N = 72, R0 = 82;
  const base = seedBars(17, N).map(v => 10 + v * 44);
  const lines = base.map((L, i) => {
    const a = i / N * Math.PI * 2, l = document.createElementNS(SVGNS, 'line');
    l.setAttribute('x1', (Math.sin(a) * R0).toFixed(1)); l.setAttribute('y1', (-Math.cos(a) * R0).toFixed(1));
    l.dataset.a = a; ring.appendChild(l); return l;
  });
  const setLen = (l, L) => { const a = +l.dataset.a; l.setAttribute('x2', (Math.sin(a) * (R0 + L)).toFixed(1)); l.setAttribute('y2', (-Math.cos(a) * (R0 + L)).toFixed(1)); };
  lines.forEach((l, i) => setLen(l, base[i]));
  const ringLoop = () => {
    if (from !== 'ring') return;
    const lit = Math.round((au.duration ? au.currentTime / au.duration : 0) * N);
    lines.forEach((l, i) => l.classList.toggle('lit', i < lit));
    if (!reduce) {
      if (an) { an.getByteFrequencyData(freq); lines.forEach((l, i) => setLen(l, base[i] * .55 + freq[(i * 3) % 90] / 255 * 52)); }
      else { const t = performance.now() / 160; lines.forEach((l, i) => setLen(l, base[i] * (.7 + .3 * Math.sin(t + i * .7)))); }
    }
    requestAnimationFrame(ringLoop);
  };

  /* ---------- conversación: alguien graba, llega el audio ---------- */
  const chat = $('#chat'), stages = $$('#stages li');
  const chatIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; chatIO.unobserve(e.target);
    const items = [...chat.children];
    if (reduce) { items.forEach(n => n.classList.add('in')); return; }
    let t = 0;
    items.forEach(n => {
      if (n.classList.contains('bub')) {
        const me = n.classList.contains('me'), rec = document.createElement('div'); rec.className = 'rec in' + (me ? ' me' : '');
        rec.innerHTML = `<span class="dot"></span><span class="mini">${[0, 1, 2, 3, 4].map(k => `<i style="--k:${k}"></i>`).join('')}</span>${me ? 'Grabando tu respuesta' : 'Grabando un audio'}`;
        setTimeout(() => n.before(rec), t);
        t += 900;
        setTimeout(() => { rec.remove(); n.classList.add('in'); n.querySelectorAll('.wv i').forEach((b, i) => setTimeout(() => b.classList.add('p'), 200 + i * 24)); }, t);
        t += 400;
      } else { setTimeout(() => n.classList.add('in'), t + 150); }
    });
  }), { threshold: .35 });
  chatIO.observe(chat);

  /* ---------- constelación y la cifra que rueda ---------- */
  const cst = $('#const'); let cLines = [];
  if (cst) {
    const pts = [[60, 150], [130, 70], [215, 110], [300, 50], [350, 160], [250, 200]];
    const pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2], [0, 5], [1, 3]];
    cLines = pairs.map(([a, b]) => { const [x1, y1] = pts[a], [x2, y2] = pts[b], L = Math.hypot(x2 - x1, y2 - y1); const l = document.createElementNS(SVGNS, 'line'); Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => l.setAttribute(k, v)); l.style.strokeDasharray = `${L} ${L}`; l.style.strokeDashoffset = reduce ? 0 : L; l.dataset.l = L; cst.appendChild(l); return l; });
    pts.forEach(([x, y], i) => { const c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', i ? 2.4 : 3.6); if (!i) c.classList.add('one'); cst.appendChild(c); });
  }
  // 1 de cada 6: la cifra rueda una sola vez, de 1 a 6, como el cuentakilómetros de la app
  const six = $('#six');
  if (six && !reduce) {
    six.innerHTML = `<span aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(n => `<i>${n}</i>`).join('')}</span>`;
    const col = six.firstChild;
    const sio = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; sio.disconnect(); col.style.transform = 'translateY(-83.333%)'; }, { threshold: .7 });
    sio.observe(six);
  }

  /* ---------- entradas suaves: 50 ms entre hermanos ---------- */
  const inkSel = '.sec .d-lg, .sec-p, .note, .topics, .open-card, .rit li, .calm-grid > div, .faq details, .strike, .off-yes, .stat, .prose > *, .sheet-head > *, .ring-wrap, .ring-cap';
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$(inkSel).forEach(n => { if (n.closest('.hero')) return; const sib = [...n.parentElement.children].filter(c => c.matches(inkSel)); const k = Math.min(5, sib.indexOf(n)); if (k > 0) n.style.setProperty('--d', `${k * 50}ms`); n.classList.add('ink'); io.observe(n); });

  /* ---------- un solo bucle de scroll ---------- */
  const bar = $('#bar'), hero = $('.hero'), chatSec = $('.chat-sec');
  const scene = $('.scene'), phs = $$('.scene .ph'), chs = $$('.story .ch');
  const strikes = $$('.strike li');
  const along = (n, a, b) => { const r = n.getBoundingClientRect(), H = innerHeight; return clamp((H * a - r.top) / (H * (a - b))); };
  const near = n => { const r = n.getBoundingClientRect(); return r.bottom > -100 && r.top < innerHeight + 100; };
  let lastY = scrollY, raf = 0, shown = 0;
  const frame = () => {
    raf = 0; const y = scrollY;
    bar.classList.toggle('solid', y > hero.offsetHeight - 80);
    if (y > 500 && y > lastY + 4) bar.classList.add('hide'); else if (y < lastY - 4 || y < 500) bar.classList.remove('hide');
    lastY = y;
    // la foto del capítulo que ocupa el centro de la pantalla
    let k = 0; chs.forEach((c, i) => { const top = c.getBoundingClientRect().top; if (top < innerHeight * .55) k = i;
      if (!reduce && i) { const p = clamp((innerHeight - top) / (innerHeight * .6)), e = 1 - Math.pow(1 - p, 2); phs[i].style.clipPath = `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)`; phs[i].style.transform = `scale(${(1.06 - e * .06).toFixed(4)})`; } });
    if (k !== shown) { phs.forEach((p, i) => p.classList.toggle('on', i === k)); shown = k; }
    scene.classList.toggle('dim', k === 1 && innerWidth < 900);
    if (!reduce && cst && near(cst)) { const p = along(cst, 1, .3) * cLines.length; cLines.forEach((l, i) => l.style.strokeDashoffset = (+l.dataset.l * (1 - clamp(p - i * .8))).toFixed(1)); }
    if (!reduce && near(chatSec)) { const p = along(chatSec, .7, -.1); const k2 = Math.min(3, Math.floor(p * 4)); stages.forEach((s, i) => s.classList.toggle('on', i <= k2)); }
    if (!reduce) strikes.forEach(li => { if (near(li)) li.style.setProperty('--s', along(li, .85, .55).toFixed(3)); });
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  strikes.forEach(li => li.style.setProperty('--s', reduce ? 1 : 0));
  if (reduce) stages.forEach(s => s.classList.add('on'));
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  frame();

  /* ---------- registro ---------- */
  const rollPass = n => { $('#pass-no').textContent = String(n).padStart(3, '0'); };
  const rpc = (fn, body) => fetch(`${CFG.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: CFG.key, Authorization: `Bearer ${CFG.key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
    .then(async r => { const j = await r.json().catch(() => null); if (!r.ok) { const e = new Error((j && (j.message || j.hint)) || r.statusText); e.status = r.status; e.code = j && j.code; throw e; } return j; });
  rpc('waitlist_left').then(n => {
    if (typeof n !== 'number') return;
    const l = $('#left');
    l.textContent = n > 0 ? (n === 1 ? 'Queda 1 lugar' : `Quedan ${n} lugares`) : 'Los 100 lugares se llenaron. Te anotamos en la lista.';
    l.classList.add('on'); // el espacio ya estaba guardado: nada se mueve cuando llega el dato
    if (n > 0 && n <= 100) rollPass(101 - n);
  }).catch(() => {});

  const form = $('#form'), err = $('#err'), go = $('#go'), adult = $('#adult'), goT = go.querySelector('span');
  // un dato que falta sacude su campo tres veces (feedback exagerado solo cuando importa)
  const shake = n => { const box = n.closest('.f') || n; if (reduce) return; box.classList.remove('shk'); void box.offsetWidth; box.classList.add('shk'); };
  // El campo con el problema queda marcado (aria-invalid) y describe el error, así el lector lo lee al llegar al campo.
  const fail = (msg, n) => { err.textContent = msg; n.setAttribute('aria-invalid', 'true'); n.setAttribute('aria-describedby', 'err'); shake(n); n.focus(); };
  form.addEventListener('input', e => { const n = e.target; if (n.getAttribute('aria-invalid')) { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); } });
  // WhatsApp en grupos de 3 (987 654 321) mientras se escribe; el cursor se queda donde estaba
  const ph = form.phone, phHint = ph.closest('.f').querySelector('small'), PH_HINT = phHint.textContent;
  ph.addEventListener('input', () => {
    const v = ph.value; if (v.startsWith('+')) { if (ph.classList.contains('bad') && phoneOk()) setPhoneErr(false); return; }
    const caret = ph.selectionStart, before = v.slice(0, caret).replace(/\D/g, '').length;
    const d = v.replace(/\D/g, '').slice(0, 15), out = d.length <= 9 ? d.replace(/(\d{3})(?=\d)/g, '$1 ') : d;
    if (out !== v) { ph.value = out; let k = 0, pos = 0; while (pos < out.length && k < before) { if (/\d/.test(out[pos])) k++; pos++; } ph.setSelectionRange(pos, pos); }
    if (ph.classList.contains('bad') && phoneOk()) setPhoneErr(false);
  });
  const phoneOk = () => /^(\+?\d{9,15})$/.test(ph.value.replace(/[^\d+]/g, ''));
  const setPhoneErr = on => { ph.classList.toggle('bad', on); ph.closest('.tel').classList.toggle('bad', on); phHint.classList.toggle('bad', on); phHint.textContent = on ? 'Son 9 dígitos, por ejemplo 987 654 321.' : PH_HINT; };
  // se revisa al salir del campo, nunca mientras se escribe por primera vez
  ph.addEventListener('blur', () => { if (ph.value.trim()) setPhoneErr(!phoneOk()); });
  adult.addEventListener('click', () => { adult.setAttribute('aria-checked', adult.getAttribute('aria-checked') !== 'true'); adult.removeAttribute('aria-invalid'); adult.removeAttribute('aria-describedby'); });
  const shareText = invite => `Te mando una botella. Botella es una app para conversar por voz con gente que comparte tus gustos. Entra aquí: ${location.origin}/${invite ? '?de=' + invite : ''}`;
  const show = (r, anim) => {
    form.hidden = true; $('.sheet-head').hidden = true; const done = $('#done'); done.hidden = false;
    if (anim && !reduce) { done.classList.remove('in'); void done.offsetWidth; done.classList.add('in'); }
    if (anim) setTimeout(() => $('#done-h').focus({ preventScroll: true }), 60);
    const first = (r.name || '').split(' ')[0];
    if (r.granted) {
      $('#done-eye').textContent = 'Tu lugar está guardado';
      $('#done-h').textContent = `${first ? first + ', tu' : 'Tu'} botella está lista.`;
      $('#done-p').textContent = 'Este es tu acceso. Guárdalo, también te sirve para volver a entrar.';
      $('#open').href = r.link || `${CFG.app}/?c=${CFG.code}`;
      $('#code').textContent = r.code || CFG.code;
      $('#done-access').hidden = false;
    } else {
      $('#done-eye').textContent = 'Lista de espera';
      $('#done-h').textContent = `${first ? first + ', ya' : 'Ya'} tienes tu lugar en la lista.`;
      $('#done-p').textContent = `Se llenaron los primeros lugares. Eres el número ${r.place} de la lista y te escribimos por WhatsApp apenas se abra el tuyo.`;
      $('#done-access').hidden = true;
    }
    $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(shareText(r.invite));
  };
  const saved = store.get('result');
  if (saved) show(saved);
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    const f = new FormData(form), name = String(f.get('name') || '').trim(), phone = String(f.get('phone') || '').replace(/[^\d+]/g, '');
    if (!name) return fail('Escribe tu nombre o apodo.', form.name);
    if (!/^(\+?\d{9,15})$/.test(phone)) { setPhoneErr(true); return fail('Revisa tu número de WhatsApp. Son 9 dígitos, por ejemplo 987 654 321.', ph); }
    if (adult.getAttribute('aria-checked') !== 'true') return fail('Confirma que tienes 18 años o más para continuar.', adult);
    go.disabled = true; go.classList.add('busy'); go.setAttribute('aria-busy', 'true'); goT.textContent = 'Guardando tu lugar';
    try {
      const r = await rpc('join_waitlist', { p_name: name, p_phone: phone, p_district: f.get('district') || null, p_ref: store.get('ref') || null, p_source: source || null });
      store.set('result', r); show(r, true);
    } catch (x) {
      if (x.code === 'PGRST202' || x.status === 404) show({ granted: true, name, link: `${CFG.app}/?c=${CFG.code}`, code: CFG.code, invite: null }, true);
      else if (/phone/.test(x.message)) err.textContent = 'Revisa tu número de WhatsApp.';
      else err.textContent = 'No pudimos guardar tu lugar. Revisa tu conexión e intenta otra vez.';
    } finally { go.disabled = false; go.classList.remove('busy'); go.removeAttribute('aria-busy'); goT.textContent = 'Quiero mi botella'; }
    $('#entrar').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
})();
