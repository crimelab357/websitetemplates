/* =========================================================
   Template runtime — crafted by CRIMELAB357
   Sliders · carousels · lightbox · cart · lottie · reveals
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SLUG = body.dataset.slug || "tpl";
  root.classList.add("js");
  // ?shot renders the final state instantly (used for thumbnails); ?shot&qa also caps hero height
  const SHOT = /[?&]shot\b/.test(location.search);
  if (SHOT) root.classList.add("shot");
  if (SHOT && /[?&]qa\b/.test(location.search)) root.classList.add("qa");

  /* ---------------- Lottie ---------------- */
  const lottieReady = () => typeof window.lottie !== "undefined" && window.LOTTIE_DATA;
  const mountLottie = el => {
    if (el._anim || !lottieReady()) return;
    const data = window.LOTTIE_DATA[el.dataset.lottie];
    if (!data) return;
    const mode = el.dataset.play || "loop";
    el._anim = window.lottie.loadAnimation({
      container: el, renderer: "svg", loop: mode !== "once" && mode !== "hover",
      autoplay: mode === "loop" && !reduce,
      animationData: JSON.parse(JSON.stringify(data)),
      rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true }
    });
    if (reduce) el._anim.goToAndStop(Math.floor(el._anim.totalFrames / 2), true);
    if (mode === "hover") {
      const host = el.closest("a,button,.card,.v-card,.step") || el;
      host.addEventListener("mouseenter", () => el._anim.goToAndPlay(0, true));
    }
  };
  const lio = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target;
    if (e.isIntersecting) {
      mountLottie(el);
      if (el._anim && (el.dataset.play || "loop") === "loop" && !reduce) el._anim.play();
      if (el._anim && el.dataset.play === "once") el._anim.goToAndPlay(0, true);
    } else if (el._anim && (el.dataset.play || "loop") === "loop") el._anim.pause();
  }), { rootMargin: "120px" });
  const initLotties = (scope = document) => $$(".lottie[data-lottie]", scope).forEach(el => lio.observe(el));
  const playOnce = el => { if (!el) return; mountLottie(el); el._anim && el._anim.goToAndPlay(0, true); };

  /* ---------------- Preloader ---------------- */
  const pre = $(".preloader");
  if (pre) { const p = $(".lottie", pre); if (p) setTimeout(() => mountLottie(p), 0); }
  const done = () => body.classList.add("loaded");
  addEventListener("load", () => setTimeout(done, pre ? 450 : 0));
  if (SHOT) done();
  document.addEventListener("DOMContentLoaded", () => setTimeout(done, 1400));
  setTimeout(done, 2600);

  /* ---------------- Nav ---------------- */
  const nav = $(".nav");
  let lastY = 0;
  const prog = $(".progress"), top = $(".to-top");
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (nav) {
      nav.classList.toggle("scrolled", y > 30);
      if (!body.classList.contains("menu-open")) nav.classList.toggle("hide", y > 500 && y > lastY + 4);
      if (y < lastY - 4 || y < 500) nav.classList.remove("hide");
    }
    const p = max > 0 ? y / max : 0;
    if (prog) prog.style.transform = `scaleX(${p})`;
    if (top) { top.classList.toggle("show", y > 700); top.style.setProperty("--off", 151 - 151 * p); }
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  top && top.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  const burger = $(".burger");
  burger && burger.addEventListener("click", () => {
    const open = body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open);
  });
  $$(".mobile-menu a").forEach(a => a.addEventListener("click", () => body.classList.remove("menu-open")));
  addEventListener("keydown", e => { if (e.key === "Escape") { body.classList.remove("menu-open", "cart-open"); closeLb(); closeVideo(); } });

  /* ---------------- Split headlines ---------------- */
  $$("[data-split]").forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--wi", i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          if (n.tagName === "EM") {
            const w = document.createElement("span"); w.className = "w";
            const s = document.createElement("span"); s.style.setProperty("--wi", i++);
            n.replaceWith(w); s.appendChild(n); w.appendChild(s);
          } else walk(n);
        }
      });
    };
    walk(el); el.classList.add("split");
  });

  /* ---------------- Reveal ---------------- */
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
  }), { threshold: .14, rootMargin: "0px 0px -50px 0px" });
  const groups = new Map();
  $$(".rv, .split, .img-reveal, .skill, .raise").forEach(el => {
    if (SHOT) { el.classList.add("in"); return; }
    const p = el.parentElement; const n = groups.get(p) || 0; groups.set(p, n + 1);
    if (el.classList.contains("rv")) el.style.transitionDelay = (n % 6) * 90 + "ms";
    rio.observe(el);
  });

  /* ---------------- Counters ---------------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
    const pre = el.dataset.pre || "", suf = el.dataset.suf || "", t0 = performance.now(), dur = 2000;
    const fmt = v => pre + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (reduce) { el.textContent = fmt(to); return; }
    const step = t => { const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4); el.textContent = fmt(to * ease); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .5 });
  $$("[data-count]").forEach(el => cio.observe(el));

  /* ---------------- Hero slider ---------------- */
  $$(".hs").forEach(hs => {
    const slides = $$(".hs-slide", hs), bars = $$(".hs-bars button", hs);
    const cur = $(".hs-count b", hs), next = $(".hs-next", hs);
    const dur = +hs.dataset.dur || 6500; hs.style.setProperty("--dur", dur + "ms");
    let i = 0, timer, left = dur, started;
    const go = n => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("on", k === i));
      bars.forEach((b, k) => { b.classList.remove("on", "done"); void b.offsetWidth; if (k < i) b.classList.add("done"); if (k === i) b.classList.add("on"); });
      if (cur) cur.textContent = String(i + 1).padStart(2, "0");
      if (next) { const ns = slides[(i + 1) % slides.length]; $("img", next).src = $("img", ns).src; $("b", next).textContent = ns.dataset.title || ""; }
      left = dur; arm();
    };
    const arm = () => { clearTimeout(timer); if (reduce || SHOT) return; started = performance.now(); timer = setTimeout(() => go(i + 1), left); };
    $(".hs-prev", hs)?.addEventListener("click", () => go(i - 1));
    $(".hs-nextbtn", hs)?.addEventListener("click", () => go(i + 1));
    next?.addEventListener("click", () => go(i + 1));
    bars.forEach((b, k) => b.addEventListener("click", () => go(k)));
    hs.addEventListener("mouseenter", () => { clearTimeout(timer); left -= performance.now() - started; hs.classList.add("paused"); });
    hs.addEventListener("mouseleave", () => { hs.classList.remove("paused"); arm(); });
    swipe(hs, d => go(i + d));
    go(0);
  });

  /* ---------------- Product hero slider ---------------- */
  $$(".hp").forEach(hp => {
    const slides = $$(".hp-slide", hp), th = $$(".hp-thumbs button", hp);
    let i = 0, t;
    const go = n => { i = (n + slides.length) % slides.length; slides.forEach((s, k) => s.classList.toggle("on", k === i)); th.forEach((b, k) => b.classList.toggle("on", k === i)); clearTimeout(t); if (!reduce) t = setTimeout(() => go(i + 1), 7000); };
    th.forEach((b, k) => b.addEventListener("click", () => go(k)));
    $(".hp-prev", hp)?.addEventListener("click", () => go(i - 1));
    $(".hp-next", hp)?.addEventListener("click", () => go(i + 1));
    swipe($(".hp-stage", hp), d => go(i + d));
    go(0);
  });

  /* ---------------- Swipe helper ---------------- */
  function swipe(el, cb) {
    if (!el) return; let x0 = null, y0 = 0;
    el.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", e => {
      if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) cb(dx < 0 ? 1 : -1); x0 = null;
    });
  }

  /* ---------------- Carousels ---------------- */
  $$(".car").forEach(car => {
    const tr = $(".car-track", car), bar = $(".car-bar i", car), dots = $(".car-dots", car);
    const prev = $$(`[data-car-prev="${car.id}"]`).concat($$(".car-prev", car));
    const nextB = $$(`[data-car-next="${car.id}"]`).concat($$(".car-next", car));
    const step = () => { const c = tr.children[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(tr).columnGap || 20) : 300; };
    prev.forEach(b => b.addEventListener("click", () => tr.scrollBy({ left: -step(), behavior: "smooth" })));
    nextB.forEach(b => b.addEventListener("click", () => tr.scrollBy({ left: step(), behavior: "smooth" })));
    const upd = () => {
      const max = tr.scrollWidth - tr.clientWidth, p = max > 0 ? tr.scrollLeft / max : 0, vis = tr.clientWidth / tr.scrollWidth;
      if (bar) { bar.style.width = vis * 100 + "%"; bar.style.transform = `translateX(${p * (1 / vis - 1) * 100}%)`; }
      prev.forEach(b => b.disabled = tr.scrollLeft < 4); nextB.forEach(b => b.disabled = tr.scrollLeft > max - 4);
      if (dots) { const n = Math.round(p * (dots.children.length - 1)); [...dots.children].forEach((d, k) => d.classList.toggle("on", k === n)); }
    };
    if (dots) {
      const n = tr.children.length;
      for (let k = 0; k < n; k++) { const d = document.createElement("button"); d.setAttribute("aria-label", "Go to slide " + (k + 1)); d.addEventListener("click", () => tr.scrollTo({ left: (tr.scrollWidth - tr.clientWidth) * k / (n - 1), behavior: "smooth" })); dots.appendChild(d); }
    }
    tr.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
    // mouse drag
    let down = false, sx = 0, sl = 0, moved = false;
    tr.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = tr.scrollLeft; });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; tr.classList.add("drag"); } tr.scrollLeft = sl - dx; });
    addEventListener("pointerup", () => { if (!down) return; down = false; if (moved) { tr.classList.remove("drag"); const s = step(); tr.scrollTo({ left: Math.round(tr.scrollLeft / s) * s, behavior: "smooth" }); } });
    tr.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    // autoplay
    if (car.dataset.auto && !reduce) {
      let t = setInterval(() => { if (tr.scrollLeft >= tr.scrollWidth - tr.clientWidth - 4) tr.scrollTo({ left: 0, behavior: "smooth" }); else tr.scrollBy({ left: step(), behavior: "smooth" }); }, +car.dataset.auto);
      car.addEventListener("mouseenter", () => clearInterval(t));
      car.addEventListener("mouseleave", () => { clearInterval(t); t = setInterval(() => { if (tr.scrollLeft >= tr.scrollWidth - tr.clientWidth - 4) tr.scrollTo({ left: 0, behavior: "smooth" }); else tr.scrollBy({ left: step(), behavior: "smooth" }); }, +car.dataset.auto); });
    }
  });

  /* ---------------- Big quote rotator ---------------- */
  $$(".quote-big").forEach(qb => {
    const qs = $$(".q", qb), dots = $(".car-dots", qb); let i = 0, t;
    qs.forEach((q, k) => { const d = document.createElement("button"); d.setAttribute("aria-label", "Quote " + (k + 1)); d.addEventListener("click", () => go(k)); dots && dots.appendChild(d); });
    const go = n => { i = (n + qs.length) % qs.length; qs.forEach((q, k) => q.classList.toggle("on", k === i)); dots && [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i)); clearTimeout(t); if (!reduce) t = setTimeout(() => go(i + 1), 6000); };
    swipe(qb, d => go(i + d)); go(0);
  });

  /* ---------------- Filters (gallery / products / listings) ---------------- */
  $$("[data-filter-group]").forEach(g => {
    const target = $(g.dataset.filterGroup); if (!target) return;
    $$(".f-btn", g).forEach(b => b.addEventListener("click", () => {
      $$(".f-btn", g).forEach(x => x.classList.toggle("on", x === b));
      const f = b.dataset.f;
      $$("[data-cat]", target).forEach(it => {
        const show = f === "all" || it.dataset.cat.split(" ").includes(f);
        it.classList.toggle("hide", !show);
        if (show) { it.classList.remove("pop"); void it.offsetWidth; it.classList.add("pop"); }
      });
    }));
  });
  $$("[data-sort]").forEach(sel => sel.addEventListener("change", () => {
    const grid = $(sel.dataset.sort); const items = $$("[data-price]", grid);
    const v = sel.value;
    items.sort((a, b) => v === "low" ? a.dataset.price - b.dataset.price : v === "high" ? b.dataset.price - a.dataset.price : a.dataset.idx - b.dataset.idx).forEach(i => grid.appendChild(i));
  }));

  /* ---------------- Lightbox ---------------- */
  let lb, lbItems = [], lbI = 0;
  const buildLb = () => {
    lb = document.createElement("div"); lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
    lb.innerHTML = `<div class="lb-top"><span class="lb-n"></span><button class="lb-x" aria-label="Close">✕</button></div><div class="lb-stage"><img alt=""><button class="lb-prev" aria-label="Previous">‹</button><button class="lb-next" aria-label="Next">›</button></div><div class="lb-cap"></div><div class="lb-thumbs"></div>`;
    body.appendChild(lb);
    $(".lb-x", lb).onclick = closeLb; $(".lb-prev", lb).onclick = () => showLb(lbI - 1); $(".lb-next", lb).onclick = () => showLb(lbI + 1);
    lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-stage")) closeLb(); });
    swipe($(".lb-stage", lb), d => showLb(lbI + d));
    addEventListener("keydown", e => { if (!lb.classList.contains("open")) return; if (e.key === "ArrowRight") showLb(lbI + 1); if (e.key === "ArrowLeft") showLb(lbI - 1); });
  };
  const showLb = n => {
    lbI = (n + lbItems.length) % lbItems.length; const it = lbItems[lbI], img = $(".lb-stage img", lb);
    img.classList.add("swap");
    setTimeout(() => { img.src = it.dataset.full || $("img", it).src; img.alt = $("img", it).alt; img.onload = () => img.classList.remove("swap"); }, 180);
    $(".lb-cap", lb).textContent = it.dataset.title || $("img", it).alt || "";
    $(".lb-n", lb).textContent = String(lbI + 1).padStart(2, "0") + " / " + String(lbItems.length).padStart(2, "0");
    $$(".lb-thumbs button", lb).forEach((b, k) => b.classList.toggle("on", k === lbI));
    $$(".lb-thumbs button", lb)[lbI]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };
  function closeLb() { if (lb) lb.classList.remove("open"); body.style.overflow = ""; }
  $$("[data-lightbox]").forEach(g => g.addEventListener("click", e => {
    const it = e.target.closest(".m-item"); if (!it) return; e.preventDefault();
    if (!lb) buildLb();
    lbItems = $$(".m-item", g).filter(x => !x.classList.contains("hide"));
    const th = $(".lb-thumbs", lb); th.innerHTML = "";
    lbItems.forEach((x, k) => { const b = document.createElement("button"); b.innerHTML = `<img src="${$("img", x).src}" alt="">`; b.onclick = () => showLb(k); th.appendChild(b); });
    lb.classList.add("open"); body.style.overflow = "hidden"; showLb(lbItems.indexOf(it));
  }));

  /* ---------------- Tabs ---------------- */
  $$("[data-tabs]").forEach(t => {
    const btns = $$(".tabs-nav button", t), panels = $$(".tab-panel", t), ind = $(".tabs-nav .ind", t);
    const go = k => {
      btns.forEach((b, j) => { b.classList.toggle("on", j === k); b.setAttribute("aria-selected", j === k); });
      panels.forEach((p, j) => p.classList.toggle("on", j === k));
      if (ind) { ind.style.left = btns[k].offsetLeft + "px"; ind.style.width = btns[k].offsetWidth + "px"; }
      initLotties(panels[k]);
    };
    btns.forEach((b, k) => b.addEventListener("click", () => go(k)));
    addEventListener("resize", () => go(btns.findIndex(b => b.classList.contains("on"))));
    go(0); document.fonts && document.fonts.ready.then(() => go(btns.findIndex(b => b.classList.contains("on"))));
  });

  /* ---------------- Accordion: one open at a time ---------------- */
  $$(".faq[data-single]").forEach(f => $$("details", f).forEach(d => d.addEventListener("toggle", () => { if (d.open) $$("details", f).forEach(o => o !== d && (o.open = false)); })));

  /* ---------------- Pricing toggle ---------------- */
  $$(".switch").forEach(sw => sw.addEventListener("click", () => {
    const on = sw.classList.toggle("on"); sw.setAttribute("aria-checked", on);
    $$("[data-m]").forEach(el => {
      const from = parseFloat(el.textContent.replace(/[^\d.]/g, "")) || 0, to = parseFloat(on ? el.dataset.y : el.dataset.m), t0 = performance.now(), cur = el.dataset.cur || "$";
      const st = t => { const k = Math.min(1, (t - t0) / 600); el.textContent = cur + Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); };
      requestAnimationFrame(st);
    });
  }));

  /* ---------------- Countdown ---------------- */
  $$("[data-countdown]").forEach(c => {
    const end = Date.now() + (+c.dataset.countdown) * 864e5 + 5.5 * 36e5;
    const f = n => String(n).padStart(2, "0");
    const tick = () => {
      const d = Math.max(0, end - Date.now());
      const v = [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60];
      $$("b", c).forEach((b, k) => { const s = f(v[k]); if (b.textContent !== s) b.textContent = s; });
    };
    tick(); setInterval(tick, 1000);
  });

  /* ---------------- Horizontal scroll section ---------------- */
  $$(".hsx").forEach(sec => {
    const tr = $(".hsx-track", sec);
    const size = () => { if (innerWidth <= 900) { sec.style.height = ""; return; } sec.style.height = (tr.scrollWidth - innerWidth + innerHeight * 1.1) + "px"; };
    const upd = () => { if (innerWidth <= 900) return; const r = sec.getBoundingClientRect(), max = tr.scrollWidth - innerWidth + 60, p = Math.min(1, Math.max(0, -r.top / (sec.offsetHeight - innerHeight))); tr.style.transform = `translate3d(${-p * max}px,0,0)`; };
    addEventListener("resize", () => { size(); upd(); }); addEventListener("scroll", upd, { passive: true });
    addEventListener("load", () => { size(); upd(); }); size(); upd();
  });

  /* ---------------- Timeline fill ---------------- */
  $$(".timeline").forEach(tl => {
    const fill = $(".tl-fill", tl);
    const upd = () => { const r = tl.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height)); fill.style.setProperty("--tl", p * 100 + "%"); fill.style.height = p * 100 + "%"; };
    addEventListener("scroll", upd, { passive: true }); upd();
  });

  /* ---------------- Parallax ---------------- */
  const par = $$("[data-speed]");
  if (par.length && !reduce) {
    const upd = () => par.forEach(el => { const r = el.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2; el.style.transform = `translate3d(0,${c * -parseFloat(el.dataset.speed)}px,0)`; });
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ---------------- Card spotlight & tilt ---------------- */
  $$(".card").forEach(c => c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }));
  if (matchMedia("(hover:hover)").matches && !reduce) {
    $$("[data-tilt]").forEach(el => {
      el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
      el.addEventListener("pointerleave", () => el.style.transform = "");
    });
    $$(".btn-primary,.round-btn,[data-magnet]").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .25}px`; });
      b.addEventListener("pointerleave", () => b.style.translate = "");
    });
  }

  /* ---------------- Custom cursor ---------------- */
  if (body.classList.contains("has-cursor") && matchMedia("(hover:hover)").matches) {
    const cur = document.createElement("div"); cur.className = "cursor"; body.appendChild(cur);
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); }; loop();
    $$("a,button,.m-item,.w-item").forEach(el => { el.addEventListener("mouseenter", () => cur.classList.add("big")); el.addEventListener("mouseleave", () => cur.classList.remove("big")); });
  }

  /* ---------------- Favourites ---------------- */
  $$(".fav").forEach(f => f.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); f.classList.toggle("on"); toast(f.classList.contains("on") ? "Saved to your wishlist" : "Removed from wishlist"); }));

  /* ---------------- Toast ---------------- */
  let toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); toastEl.innerHTML = `<div class="lottie" data-lottie="check" data-play="once"></div><span></span>`; body.appendChild(toastEl); }
    $("span", toastEl).textContent = msg; toastEl.classList.add("show"); playOnce($(".lottie", toastEl));
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }
  window.tplToast = toast;

  /* ---------------- Cart ---------------- */
  const KEY = "cart-" + SLUG, money = v => (body.dataset.cur || "$") + v.toFixed(2);
  let cart = []; try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const drawer = $(".drawer");
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} render(); };
  const render = () => {
    const n = cart.reduce((a, c) => a + c.q, 0), tot = cart.reduce((a, c) => a + c.q * c.price, 0);
    $$(".cart-count").forEach(b => { b.textContent = n; b.classList.toggle("on", n > 0); });
    if (!drawer) return;
    const list = $(".items", drawer);
    if (!cart.length) list.innerHTML = `<div class="empty"><div class="lottie" data-lottie="bag"></div><p>Your bag is empty.<br>Let's find something beautiful.</p></div>`;
    else list.innerHTML = cart.map((c, k) => `<div class="ci"><img src="${c.img}" alt=""><div><b>${c.name}</b><small>${c.opt || ""}</small><div class="qty"><button data-q="${k}" data-d="-1" aria-label="Decrease">−</button><input value="${c.q}" readonly aria-label="Quantity"><button data-q="${k}" data-d="1" aria-label="Increase">+</button></div></div><div><div class="pr">${money(c.price * c.q)}</div><button class="rm" data-rm="${k}">Remove</button></div></div>`).join("");
    $(".tot b", drawer).textContent = money(tot);
    const free = +(drawer.dataset.free || 150), sb = $(".ship-bar i", drawer), sm = $(".ship-msg", drawer);
    if (sb) sb.style.width = Math.min(100, tot / free * 100) + "%";
    if (sm) sm.textContent = tot >= free ? "You've unlocked free express shipping ✦" : `Add ${money(free - tot)} more for free shipping`;
    initLotties(list);
  };
  const add = (p, q = 1) => {
    const f = cart.find(c => c.id === p.id && c.opt === p.opt);
    if (f) f.q += q; else cart.push({ ...p, q });
    save(); $$(".cart-count").forEach(b => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
    toast(`${p.name} added to bag`);
  };
  body.addEventListener("click", e => {
    const a = e.target.closest("[data-add]");
    if (a) {
      e.preventDefault();
      const p = JSON.parse(a.dataset.add);
      const pd = a.closest(".pd-info");
      let q = 1;
      if (pd) { q = +($(".qty input", pd)?.value || 1); const opts = $$(".opt-row .on", pd).map(o => o.dataset.v).filter(Boolean); p.opt = opts.join(" · "); }
      add(p, q); return;
    }
    const qb = e.target.closest("[data-q]");
    if (qb) { const c = cart[+qb.dataset.q]; c.q += +qb.dataset.d; if (c.q < 1) cart.splice(+qb.dataset.q, 1); save(); return; }
    const rm = e.target.closest("[data-rm]");
    if (rm) { cart.splice(+rm.dataset.rm, 1); save(); return; }
    if (e.target.closest("[data-cart-open]")) { e.preventDefault(); body.classList.add("cart-open"); return; }
    if (e.target.closest("[data-cart-close]")) { body.classList.remove("cart-open"); return; }
    if (e.target.closest("[data-checkout]")) { e.preventDefault(); if (!cart.length) { toast("Your bag is empty"); return; } cart = []; save(); body.classList.remove("cart-open"); toast("Order placed — thank you! (demo)"); }
  });
  render();

  /* ---------------- Product detail ---------------- */
  $$(".pd").forEach(pd => {
    const main = $(".pd-main img", pd);
    $$(".pd-thumbs button", pd).forEach(b => b.addEventListener("click", () => {
      $$(".pd-thumbs button", pd).forEach(x => x.classList.toggle("on", x === b));
      main.classList.add("swap"); setTimeout(() => { main.src = $("img", b).src; main.classList.remove("swap"); }, 220);
    }));
    $$(".opt-row", pd).forEach(r => $$("button", r).forEach(b => b.addEventListener("click", () => {
      $$("button", r).forEach(x => x.classList.toggle("on", x === b));
      const lab = r.parentElement.querySelector("b span"); if (lab) lab.textContent = b.dataset.v;
    })));
  });
  body.addEventListener("click", e => {
    const b = e.target.closest("button[data-step]"); if (!b) return;
    const inp = $("input", b.parentElement); inp.value = Math.max(1, Math.min(99, (+inp.value || 1) + +b.dataset.step));
  });

  /* ---------------- Forms ---------------- */
  $$("form[data-demo]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("[required]", f).forEach(i => { const bad = !i.value.trim() || (i.type === "email" && !/^\S+@\S+\.\S+$/.test(i.value)); i.closest(".field")?.classList.toggle("err", bad); if (bad) ok = false; });
    if (!ok) { toast("Please complete the highlighted fields"); return; }
    const box = f.closest(".form");
    if (box) { box.classList.add("sent"); playOnce($(".done .lottie", box)); }
    else { toast(f.dataset.demo || "Thanks — you're on the list!"); f.reset(); }
  }));
  $$("[data-reset-form]").forEach(b => b.addEventListener("click", () => { const box = b.closest(".form"); box.classList.remove("sent"); $("form", box).reset(); }));
  $$("[data-toast]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); toast(b.dataset.toast); }));

  /* ---------------- Amount chips ---------------- */
  $$(".amounts").forEach(a => $$("button", a).forEach(b => b.addEventListener("click", () => { $$("button", a).forEach(x => x.classList.toggle("on", x === b)); const out = $(a.dataset.out); if (out) out.textContent = b.textContent; })));

  /* ---------------- Video modal ---------------- */
  let vm;
  function closeVideo() { if (!vm) return; vm.classList.remove("open"); const v = $("video", vm); v.pause(); body.style.overflow = ""; }
  body.addEventListener("click", e => {
    const t = e.target.closest("[data-video]"); if (!t) return; e.preventDefault();
    if (!vm) {
      vm = document.createElement("div"); vm.className = "vmodal"; vm.innerHTML = `<button class="x" aria-label="Close video">✕</button><div class="vbox"><video controls playsinline></video></div>`; body.appendChild(vm);
      vm.addEventListener("click", ev => { if (ev.target === vm || ev.target.closest(".x")) closeVideo(); });
    }
    const v = $("video", vm); v.src = t.dataset.video; v.poster = t.dataset.poster || ""; vm.classList.add("open"); body.style.overflow = "hidden"; v.play().catch(() => {});
  });

  /* ---------------- Music player (visual demo) ---------------- */
  const player = $(".player");
  if (player) {
    const tracks = $$(".track"); let cur = -1, playing = false, pos = 0, len = 200, raf, last;
    const pp = $(".pp", player), barI = $(".pbar i", player);
    const setIcon = () => pp.innerHTML = playing ? pp.dataset.pause : pp.dataset.play;
    const frame = t => { if (playing) { pos += (t - last) / 1000; if (pos >= len) { load(cur + 1); } barI.style.width = pos / len * 100 + "%"; } last = t; raf = requestAnimationFrame(frame); };
    const load = k => {
      cur = (k + tracks.length) % tracks.length; const tk = tracks[cur];
      tracks.forEach(x => x.classList.toggle("on", x === tk));
      $("img", player).src = $("img", tk).src; $("b", player).textContent = $("b", tk).textContent; $("small", player).textContent = $("small", tk).textContent;
      const [m, s] = (tk.dataset.len || "3:20").split(":"); len = +m * 60 + +s; pos = 0; playing = true; setIcon(); player.classList.add("show");
    };
    tracks.forEach((tk, k) => tk.addEventListener("click", () => { if (k === cur) { playing = !playing; setIcon(); tk.classList.toggle("on", playing); } else load(k); }));
    pp.addEventListener("click", () => { if (cur < 0) return load(0); playing = !playing; setIcon(); tracks[cur].classList.toggle("on", playing); });
    $(".pnext", player)?.addEventListener("click", () => load(cur + 1));
    $(".pprev", player)?.addEventListener("click", () => load(cur - 1));
    $(".pbar", player).addEventListener("click", e => { const r = e.currentTarget.getBoundingClientRect(); pos = (e.clientX - r.left) / r.width * len; });
    $$("[data-play-all]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); load(0); }));
    last = performance.now(); raf = requestAnimationFrame(frame);
  }

  /* ---------------- Active nav link ---------------- */
  const here = location.pathname.split("/").pop() || "index.html";
  $$(".menu a, .mobile-menu a").forEach(a => { const h = a.getAttribute("href"); if (h === here) a.classList.add("active"); });
  const secLinks = $$('.menu a[href^="#"]');
  if (secLinks.length) {
    const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) secLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
    secLinks.forEach(a => { const s = $(a.getAttribute("href")); s && sio.observe(s); });
  }

  /* ---------------- Year ---------------- */
  $$("[data-year]").forEach(y => y.textContent = new Date().getFullYear());

  /* ---------------- Go ---------------- */
  initLotties();
  if (!lottieReady()) addEventListener("load", () => initLotties());
})();
