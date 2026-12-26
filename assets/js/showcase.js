/* CRIMELAB357 template showcase */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const T = window.TEMPLATES, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const img = (t, k) => `assets/img/${k}/${t.f}.webp`;
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const HEART = 'M12 20.5s-8-4.8-9.5-10C1.5 6.8 4 4 7 4c2.2 0 3.7 1.3 5 3 1.3-1.7 2.8-3 5-3 3 0 5.5 2.8 4.5 6.5-1.5 5.2-9.5 10-9.5 10z';
  const DOWN = 'M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14', OUT = 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6';
  const by = new Map(T.map(t => [t.f, t]));
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- small helpers ---------- */
  let sayT; let tick; const say = m => { const e = $('#say'); $('span', e).textContent = m; if (window.lottie) { tick = tick || lottie.loadAnimation({ container: $('#tick'), renderer: 'svg', loop: false, autoplay: false, animationData: LOTTIE['loop:check'] }); RM ? tick.goToAndStop(60, true) : tick.goToAndPlay(0, true); } e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 2400); };
  const lot = new IntersectionObserver(es => es.forEach(e => { const el = e.target; if (e.isIntersecting && !el._l && window.lottie) el._l = lottie.loadAnimation({ container: el, renderer: 'svg', loop: !RM, autoplay: !RM, animationData: LOTTIE[el.dataset.l] }); }));
  $$('.lt').forEach(e => lot.observe(e));
  $('#theme').onclick = () => { const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; try { localStorage.setItem('cl-theme', t); } catch (e) { } };

  /* ---------- shortlist ---------- */
  let fav = new Set(store.get('cl-list', []).filter(f => by.has(f)));
  const paintFav = () => { $('#listN').textContent = fav.size; $$('[data-h]').forEach(b => { const o = fav.has(b.dataset.h); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); if (cur) $('#lH').classList.toggle('on', fav.has(cur.f)); };
  const toggle = f => { fav.has(f) ? fav.delete(f) : fav.add(f); store.set('cl-list', [...fav]); paintFav(); say(fav.has(f) ? `${by.get(f).b} is on your shortlist` : `${by.get(f).b} removed`); if (!$('#list').hidden) drawList(); };
  const drawList = () => { $('#listB').innerHTML = fav.size ? [...fav].map(f => { const t = by.get(f); return `<div class="li"><button data-o="${f}"><img src="${img(t, 's')}" alt=""></button><div><b>${esc(t.b)}</b><a href="downloads/${f}.zip" download>Download</a></div><button class="ic" data-rm="${f}" aria-label="Remove ${esc(t.b)}">${svg('M6 6l12 12M18 6 6 18')}</button></div>`; }).join('') : '<p>Nothing here yet. Tap the heart on any template to keep it for later.</p>'; };
  const listOpen = o => { $('#list').hidden = $('#veil').hidden = !o; document.body.classList.toggle('lock', o || !$('#lab').hidden); if (o) { drawList(); $('#listX').focus(); } else $('#listBtn').focus(); };
  $('#listBtn').onclick = () => listOpen(true); $('#listX').onclick = () => listOpen(false);
  $('#veil').onclick = () => { if (!$('#list').hidden) listOpen(false); rail(false); };
  $('#listB').onclick = e => { const r = e.target.closest('[data-rm]'), o = e.target.closest('[data-o]'); if (r) toggle(r.dataset.rm); if (o) { listOpen(false); open(o.dataset.o); } };

  /* ---------- filters ---------- */
  const MOOD = { lux: 'Luxury', edit: 'Editorial', swiss: 'Minimal', org: 'Natural', tech: 'Futuristic', play: 'Playful', retro: 'Retro', dark: 'Cinematic', soft: 'Soft' };
  const FEAT = { vid: ['Video background', t => t.vid], bg: ['Animated background', t => t.bg.length], shop: ['Online shop', t => t.shop], multi: ['Several pages', t => t.pg.length > 1], one: ['One page', t => t.pg.length === 1] };
  const COL = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'black', 'white'];
  const S = { cat: '', mood: new Set(), col: '', feat: new Set(), q: '', sort: 'new' };
  const cats = [...new Set(T.map(t => t.c))].sort();
  const words = t => t.s || (t.s = [t.b, t.g, t.h, t.c, t.k, MOOD[t.m], t.e, t.bg.join(' '), t.hue.join(' '), t.vid ? 'video film' : '', t.shop ? 'shop store cart' : '', t.n].join(' ').toLowerCase());
  const pass = (t, skip) => (skip === 'cat' || !S.cat || t.c === S.cat) && (skip === 'mood' || !S.mood.size || S.mood.has(t.m)) && (skip === 'col' || !S.col || t.hue.includes(S.col)) && (skip === 'feat' || [...S.feat].every(f => FEAT[f][1](t))) && (!S.q || S.q.split(/\s+/).every(w => words(t).includes(w)));
  const SORT = { new: (a, b) => b.n - a.n, az: (a, b) => a.b.localeCompare(b.b), dark: (a, b) => a.l - b.l, light: (a, b) => b.l - a.l };
  let mixed = null, res = [], shown = 0;
  const grid = $('#grid');
  const card = (t, i) => `<article class="card"><button class="shot" data-o="${t.f}" aria-label="Preview ${esc(t.b)}"><img class="t" src="${img(t, grid.classList.contains('m') ? 'm' : 'd')}" alt="${esc(t.b)}, ${esc(t.g)}" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async">${t.vid ? '<em>Video</em>' : ''}</button><div class="cap"><h3>${esc(t.b)}</h3><p>${esc(t.g)}</p><div><button class="ic hb${fav.has(t.f) ? ' on' : ''}" data-h="${t.f}" aria-pressed="${fav.has(t.f)}" aria-label="Shortlist ${esc(t.b)}" title="Shortlist">${svg(HEART)}</button><a class="ic" href="templates/${t.f}/index.html" target="_blank" rel="noopener" aria-label="Open ${esc(t.b)} in a new tab" title="Open in a new tab">${svg(OUT)}</a><a class="ic" href="downloads/${t.f}.zip" download data-z="${esc(t.b)}" aria-label="Download ${esc(t.b)}, ${t.z}" title="Download, ${t.z}">${svg(DOWN)}</a></div></div></article>`;
  const more = () => { if (shown >= res.length) return; const n = res.slice(shown, shown + 24); grid.insertAdjacentHTML('beforeend', n.map((t, i) => card(t, shown + i)).join('')); shown += n.length; };
  const chips = () => { const a = []; if (S.cat) a.push(['cat', S.cat, S.cat]); S.mood.forEach(m => a.push(['mood', m, MOOD[m]])); if (S.col) a.push(['col', S.col, S.col[0].toUpperCase() + S.col.slice(1)]); S.feat.forEach(f => a.push(['feat', f, FEAT[f][0]])); if (S.q) a.push(['q', '', `“${S.q}”`]); $('#act').innerHTML = a.map(c => `<button data-k="${c[0]}" data-x="${esc(c[1])}" aria-label="Remove filter ${esc(c[2])}">${esc(c[2])}</button>`).join('') + (a.length > 1 ? '<button class="clr" data-k="all">Clear all</button>' : ''); $('#fN').hidden = !a.length; $('#fN').textContent = a.length; };
  const rails = () => {
    const n = (k, f) => T.filter(t => pass(t, k) && f(t)).length;
    $('#fCat').innerHTML = [['', 'Everything'], ...cats.map(c => [c, c])].map(([v, l]) => `<button data-v="${esc(v)}" class="${S.cat === v ? 'on' : ''}" aria-pressed="${S.cat === v}">${esc(l)}<i>${n('cat', t => !v || t.c === v)}</i></button>`).join('');
    $('#fMood').innerHTML = Object.entries(MOOD).map(([v, l]) => `<button data-v="${v}" class="${S.mood.has(v) ? 'on' : ''}" aria-pressed="${S.mood.has(v)}">${l}</button>`).join('');
    $('#fCol').innerHTML = COL.map(c => `<button data-v="${c}" class="c-${c}${S.col === c ? ' on' : ''}" aria-pressed="${S.col === c}" aria-label="${c}" title="${c[0].toUpperCase() + c.slice(1)}"></button>`).join('');
    $('#fFeat').innerHTML = Object.entries(FEAT).map(([v, l]) => `<button data-v="${v}" class="${S.feat.has(v) ? 'on' : ''}" aria-pressed="${S.feat.has(v)}">${l[0]}</button>`).join('');
  };
  const run = (jump) => { res = T.filter(t => pass(t)); if (S.sort === 'mix') { mixed = mixed || new Map(T.map(t => [t.f, Math.random()])); res.sort((a, b) => mixed.get(a.f) - mixed.get(b.f)); } else res.sort(SORT[S.sort]); grid.innerHTML = ''; shown = 0; more(); $('#none').hidden = !!res.length; $('#count').textContent = res.length === T.length ? `${T.length} templates` : `${res.length} of ${T.length} templates`; chips(); rails(); if (jump && scrollY > $('#browse').offsetTop + 10) scrollTo({ top: $('#browse').offsetTop - 50, behavior: 'instant' }); };
  $('#rail').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v, g = b.parentElement.id; if (g === 'fCat') S.cat = S.cat === v ? '' : v; if (g === 'fMood') S.mood.has(v) ? S.mood.delete(v) : S.mood.add(v); if (g === 'fCol') S.col = S.col === v ? '' : v; if (g === 'fFeat') S.feat.has(v) ? S.feat.delete(v) : S.feat.add(v); run(true); const f = $(`#${g} [data-v="${CSS.escape(v)}"]`); f && f.focus({ preventScroll: true }); };
  const clear = () => { S.cat = S.col = S.q = ''; S.mood.clear(); S.feat.clear(); $('#q').value = $('#q0').value = ''; run(true); };
  $('#act').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { k, x } = b.dataset; if (k === 'all') return clear(); if (k === 'cat') S.cat = ''; if (k === 'mood') S.mood.delete(x); if (k === 'col') S.col = ''; if (k === 'feat') S.feat.delete(x); if (k === 'q') { S.q = ''; $('#q').value = $('#q0').value = ''; } run(true); };
  $('#none2').onclick = clear;
  let qt; $('#q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value.trim().toLowerCase(); run(true); }, 130); };
  $('#find').onsubmit = e => { e.preventDefault(); S.q = $('#q0').value.trim().toLowerCase(); $('#q').value = $('#q0').value; run(); $('#browse').scrollIntoView(); };
  $('#sort').onchange = e => { S.sort = e.target.value; mixed = null; run(); };
  $('#size').value = store.get('cl-size', 2); const size = () => { grid.dataset.s = $('#size').value; store.set('cl-size', $('#size').value); }; $('#size').oninput = size; size();
  $('#view').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#view button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); grid.classList.toggle('m', b.dataset.v === 'm'); run(); };
  const rail = o => { $('#rail').classList.toggle('on', o); if (innerWidth <= 980) { $('#veil').hidden = !o; document.body.classList.toggle('lock', o); } }; $('#railO').onclick = () => rail(true); $('#railX').onclick = () => rail(false);
  new IntersectionObserver(e => { if (e[0].isIntersecting) more(); }, { rootMargin: '1400px' }).observe($('#more'));
  grid.onclick = e => { const h = e.target.closest('[data-h]'), o = e.target.closest('[data-o]'); if (h) { toggle(h.dataset.h); return; } if (o) open(o.dataset.o); };
  document.addEventListener('click', e => { const z = e.target.closest('[data-z]'); if (z) say(`Downloading ${z.dataset.z}`); });

  /* the whole page scrolls past while you hover */
  if (matchMedia('(hover:hover)').matches && !RM) {
    let on = null; const stop = () => { if (!on) return; const { i, a } = on; on = null; i.classList.remove('on'); a && a.pause(); setTimeout(() => i.remove(), 400); };
    grid.addEventListener('pointerover', e => { const s = e.target.closest('.shot'); if (!s || (on && on.s === s) || grid.classList.contains('m')) return; stop(); const i = new Image(); i.className = 'f'; i.alt = ''; const me = on = { s, i, a: null }; i.onload = () => { if (on !== me) return; s.appendChild(i); requestAnimationFrame(() => { i.classList.add('on'); const d = i.offsetHeight - s.offsetHeight; if (d > 0) me.a = i.animate([{ transform: 'none' }, { transform: `translateY(${-d}px)` }], { duration: Math.max(3500, d * 6.5), delay: 350, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards', direction: 'alternate', iterations: Infinity }); }); }; i.src = img(by.get(s.dataset.o), 'f'); });
    grid.addEventListener('pointerout', e => { if (on && !on.s.contains(e.relatedTarget)) stop(); });
  }

  /* ---------- the wall ---------- */
  const wall = $('#wall'); let tiles = [], TW, TH, G, NC, NR, X = 0, Y = 0, vx = -.35, vy = -.16, drag = null, moved = 0, vis = true; const order = T.map((_, i) => i).sort((a, b) => ((a * 7919) % 503) - ((b * 7919) % 503));
  const layout = () => { TW = innerWidth < 700 ? 210 : Math.max(270, innerWidth / 5.2); TH = TW * .625; G = innerWidth < 700 ? 10 : 16; NC = Math.ceil(innerWidth / (TW + G)) + 2; NR = Math.ceil(wall.clientHeight / (TH + G)) + 2; wall.innerHTML = ''; tiles = Array.from({ length: NC * NR }, (_, k) => { const e = document.createElement('div'); e.className = 'tile'; e.style.width = TW + 'px'; e.style.height = TH + 'px'; e.innerHTML = '<img alt="" draggable="false"><b></b>'; wall.appendChild(e); return { e, c: k % NC, r: Math.floor(k / NC), i: -1 }; }); };
  const mod = (a, n) => ((a % n) + n) % n;
  const place = () => { const w = TW + G, h = TH + G; for (const t of tiles) { const ox = Math.floor((-X + (NC - 1 - t.c) * w) / (NC * w)) * NC + t.c, col = ox + (ox * w + X < -w ? NC : 0), oy = Math.floor((-Y + (NR - 1 - t.r) * h) / (NR * h)) * NR + t.r, row = oy + (oy * h + Y < -h ? NR : 0); const px = col * w + X, py = row * h + Y + (mod(col, 2) ? h * .5 : 0) - h * .5; const i = order[mod(col * 31 + row * 7, T.length)]; if (i !== t.i) { t.i = i; const d = T[i]; t.e.dataset.o = d.f; t.e.firstChild.src = img(d, 's'); t.e.lastChild.textContent = d.b; } t.e.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`; } };
  layout(); place(); let ww = innerWidth; addEventListener('resize', () => { if (innerWidth !== ww) { ww = innerWidth; layout(); place(); } });
  const loop = () => { if (vis && $('#lab').hidden && !document.hidden) { if (!drag) { X += vx; Y += vy; vx += (-.35 - vx) * .03; vy += (-.16 - vy) * .03; } place(); } requestAnimationFrame(loop); }; if (!RM) loop();
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(wall);
  wall.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; moved = 0; wall.classList.add('dr'); });
  addEventListener('pointermove', e => { if (!drag) return; vx = e.clientX - drag[0]; vy = e.pointerType === 'touch' ? 0 : e.clientY - drag[1]; X += vx; Y += vy; moved += Math.abs(vx) + Math.abs(vy); drag = [e.clientX, e.clientY]; if (RM) place(); });
  addEventListener('pointerup', () => { drag = null; wall.classList.remove('dr'); }); addEventListener('pointercancel', () => { drag = null; wall.classList.remove('dr'); });
  wall.addEventListener('click', e => { const t = e.target.closest('[data-o]'); if (t && moved < 8) open(t.dataset.o); });

  /* ---------- device lab ---------- */
  const D = { desktop: [1440, 900], laptop: [1280, 800], tablet: [820, 1180, 16, 'tb2'], phone: [390, 844, 12, 'p'], both: [1440, 900] };
  const lab = $('#lab'), dv = $('#dv'), dv2 = $('#dv2'), fr = $('#fr'), fr2 = $('#fr2'), stage = $('#stage'); let cur = null, dev = 'desktop', rot = false, cw = 0, pg = 'index.html', from = null;
  const fitDev = quick => { if (lab.hidden) return; let [w, h, pad = 0, cls = ''] = D[dev]; if (rot && pad) [w, h] = [h, w]; if (cw) w = cw; const W = stage.clientWidth - (innerWidth < 700 ? 16 : 76), H = stage.clientHeight - 36, fw = w + pad * 2; let s, fh; if (!pad) { const wmax = dev === 'both' ? W * .8 : W; s = Math.min(1, wmax / fw); fh = Math.max(h, Math.min(1300, H / s)); if (fh * s > H) { fh = H / s; } } else { fh = h + pad * 2; s = Math.min(1, W / fw, H / fh); } dv.className = 'dv ' + (cw ? '' : cls) + (quick ? ' no' : ''); dv.style.width = fw + 'px'; dv.style.height = fh + 'px'; const both = dev === 'both'; const p2 = both ? Math.min(1, H * .86 / 868) : 0; const shift = both ? -(414 * p2) * .32 : 0; dv.style.transform = `translate(${-fw * s / 2 + shift}px,${-fh * s / 2}px) scale(${s})`; dv2.hidden = !both; if (both) { dv2.className = 'dv p ph2'; dv2.style.width = '414px'; dv2.style.height = '868px'; dv2.style.transform = `translate(${fw * s / 2 + shift - 414 * p2 * .62}px,${H / 2 - 868 * p2}px) scale(${p2})`; if (cur && fr2.dataset.s !== cur.f + pg) { fr2.dataset.s = cur.f + pg; fr2.src = `templates/${cur.f}/${pg}`; } } else if (fr2.dataset.s) { fr2.dataset.s = ''; fr2.src = 'about:blank'; } $$('.gr').forEach(g => g.hidden = !!pad && !cw || both); $('#dims').textContent = `${Math.round(w)} px at ${Math.round(s * 100)}%`; $('#rot').disabled = !pad; $$('#dev button').forEach(b => b.classList.toggle('on', b.dataset.d === dev && !cw)); dv._s = s; };
  const go = p => { pg = p; $('#ldr').classList.remove('off'); fr.src = `templates/${cur.f}/${p}`; $$('#pgs button').forEach(b => b.classList.toggle('on', b.dataset.p === p)); $('#lO').href = fr.src; fitDev(); };
  fr.onload = () => setTimeout(() => $('#ldr').classList.add('off'), 200);
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return c[0] * .3 + c[1] * .59 + c[2] * .11; };
  const show = t => { cur = t; $('#lN').textContent = t.b; $('#lT').textContent = `${t.g}, no. ${t.n}`; $('#lD').href = `downloads/${t.f}.zip`; $('#lD').dataset.z = t.b; $('#lD').title = t.z; $('#pgs').innerHTML = t.pg.length > 1 ? t.pg.map(p => `<button role="tab" data-p="${p[1]}">${esc(p[0])}</button>`).join('') : ''; $('#iN').textContent = t.b; $('#iG').textContent = t.h; $('#iD').innerHTML = [['Industry', t.c], ['Style', MOOD[t.m]], ['Hero', t.e], ['Background', t.vid ? 'Film' : t.bg.length ? 'Animated, ' + t.bg.join(' and ') : 'Photography'], ['Typeface', t.fd], ['Pages', t.pg.map(p => p[0]).join(', ')], ['Download', t.z]].map(d => `<div><dt>${d[0]}</dt><dd>${esc(d[1])}</dd></div>`).join(''); $('#iP').innerHTML = t.col.map((c, i) => `<button data-c="${c}" id="pc${i}" aria-label="Copy ${c}">${c.toUpperCase()}</button>`).join(''); t.col.forEach((c, i) => { const b = $('#pc' + i); b.style.background = c; b.style.color = lum(c) > 140 ? '#111' : '#fff'; }); $('#iR').innerHTML = T.filter(x => x !== t && (x.k === t.k || (x.m === t.m && x.c === t.c))).slice(0, 4).map(x => `<button data-o="${x.f}"><img src="${img(x, 's')}" alt="">${esc(x.b)}</button>`).join(''); $('#lH').classList.toggle('on', fav.has(t.f)); go(t.pg[0][1]); try { history.replaceState(null, '', '#t=' + t.f); } catch (e) { } };
  const open = f => { const t = by.get(f); if (!t) return; if (lab.hidden) { from = document.activeElement; if (innerWidth < 700) dev = 'phone'; lab.hidden = false; document.body.classList.add('lock'); $('#lX').focus(); } show(t); };
  const close = () => { lab.hidden = true; fr.src = fr2.src = 'about:blank'; fr2.dataset.s = ''; cur = null; document.body.classList.remove('lock'); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } from && from.focus && from.focus({ preventScroll: true }); };
  const step = d => { const L = res.includes(cur) ? res : T; const i = L.indexOf(cur); show(L[(i + d + L.length) % L.length]); };
  const setDev = d => { dev = d; cw = 0; rot = false; fitDev(); };
  $('#lX').onclick = close; $('#pv').onclick = () => step(-1); $('#nx').onclick = () => step(1); $('#lH').onclick = () => toggle(cur.f); $('#rot').onclick = () => { rot = !rot; fitDev(); };
  $('#dev').onclick = e => { const b = e.target.closest('button'); if (b) setDev(b.dataset.d); }; $('#pgs').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.p); };
  const info = () => { const o = $('#info').classList.toggle('on'); $('#inf').setAttribute('aria-expanded', o); store.set('cl-info', o); }; $('#inf').onclick = info; if (store.get('cl-info', false)) info();
  $('#iR').onclick = e => { const b = e.target.closest('[data-o]'); if (b) open(b.dataset.o); }; $('#iP').onclick = e => { const b = e.target.closest('[data-c]'); if (b) (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.c) : Promise.reject()).then(() => say(b.dataset.c + ' copied'), () => say(b.dataset.c)); };
  new ResizeObserver(() => fitDev(true)).observe(stage);
  $$('.gr').forEach(g => g.addEventListener('pointerdown', e => { e.preventDefault(); g.setPointerCapture(e.pointerId); lab.classList.add('dg'); const x0 = e.clientX, w0 = cw || D[dev][0], s = dv._s, k = g.classList.contains('l') ? -1 : 1; const mv = v => { cw = Math.max(320, Math.min(1920, w0 + (v.clientX - x0) * 2 * k / s)); fitDev(true); }; const up = () => { g.removeEventListener('pointermove', mv); lab.classList.remove('dg'); }; g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up, { once: true }); g.addEventListener('pointercancel', up, { once: true }); }));
  $('#rand').onclick = () => open(T[Math.floor(Math.random() * T.length)].f);

  document.addEventListener('keydown', e => { const ty = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName); if (e.key === 'Escape') { if (!$('#list').hidden) return listOpen(false); if (!lab.hidden) return close(); if ($('#rail').classList.contains('on')) return rail(false); if (ty) e.target.blur(); return; } if (ty) return; if (e.key === '/' && lab.hidden) { e.preventDefault(); $('#q').focus(); return; } if (lab.hidden || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 'arrowright') step(1); else if (k === 'arrowleft') step(-1); else if (k >= '1' && k <= '5') setDev(Object.keys(D)[k - 1]); else if (k === 'r' && D[dev][2]) { rot = !rot; fitDev(); } else if (k === 'f') toggle(cur.f); else if (k === 'i') info(); });

  run(); paintFav(); const m = location.hash.match(/^#t=(.+)/); if (m) open(decodeURIComponent(m[1]));
})();
