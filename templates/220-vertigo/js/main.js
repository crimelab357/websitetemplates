/* Vertigo — interactions. jQuery + GSAP. Template by CRIMELAB357 */
jQuery(function ($) {
  'use strict';
  const STILL = /[?&]still/.test(location.search),
    RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.config({ nullTargetWarn: false });
  if (STILL) $('html').addClass('still');

  /* Smooth scrolling */
  let lenis = null;
  if (!RM && !STILL && matchMedia('(hover:hover)').matches) {
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $(document).on('click', 'a[href^="#"]', function (e) {
    const h = $(this).attr('href');
    if (h.length < 2) {
      e.preventDefault();
      return;
    }
    const t = $(h)[0];
    if (!t) return;
    e.preventDefault();
    $('html').removeClass('menu');
    lenis ? (lenis.start(), lenis.scrollTo(t, { offset: -70 })) : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  });

  /* Lottie: icons draw themselves in, loops run while visible */
  const mount = (el) => {
    if (el._l || !window.LOTTIE) return;
    const k = el.dataset.l,
      d = LOTTIE[k];
    if (!d) return;
    const loop = k.startsWith('loop:');
    el._l = lottie.loadAnimation({ container: el, renderer: 'svg', loop, autoplay: false, animationData: JSON.parse(JSON.stringify(d)) });
    if (STILL || RM) el._l.goToAndStop(el._l.totalFrames - 1, true);
    else el._l.play();
    if (!loop)
      $(el)
        .closest('a,article,.c,.p,div')
        .on('mouseenter', () => {
          if (!RM) el._l.goToAndPlay(0, true);
        });
  };
  const lio = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        const l = e.target._l;
        if (e.isIntersecting) mount(e.target);
        if (l && e.target.dataset.l.startsWith('loop:') && !STILL && !RM) e.isIntersecting ? l.play() : l.pause();
      }),
    { rootMargin: '0px 0px -6% 0px' },
  );
  $('[data-l]').each((_, e) => {
    STILL ? mount(e) : lio.observe(e);
  });

  /* Messages and demo forms */
  let tt;
  window.toast = (m) => {
    let t = $('.toast');
    if (!t.length) t = $('<div class="toast" role="status"><div class="lt" data-l="loop:check"></div><span></span></div>').appendTo('body');
    t.find('span').text(m);
    const l = t.find('.lt')[0];
    mount(l);
    if (l._l) {
      l._l.loop = false;
      l._l.goToAndPlay(0, true);
    }
    t.addClass('on');
    clearTimeout(tt);
    tt = setTimeout(() => t.removeClass('on'), 3600);
  };
  $(document)
    .on('submit', 'form[data-demo]', function (e) {
      e.preventDefault();
      toast($(this).data('demo'));
      this.reset();
    })
    .on('click', '[data-toast]', function () {
      toast($(this).data('toast'));
    });

  /* Navigation */
  const H = $('html');
  $('.bg-b').on('click', function () {
    const o = H.toggleClass('menu').hasClass('menu');
    $(this).attr({ 'aria-expanded': o, 'aria-label': o ? 'Close menu' : 'Open menu' });
    $('.ovl').attr('aria-hidden', !o);
    lenis && (o ? lenis.stop() : lenis.start());
  });
  $(document).on('keydown', (e) => {
    if (e.key === 'Escape' && H.hasClass('menu')) $('.bg-b').trigger('click');
  });
  let ly = 0;
  const onS = () => {
    const y = scrollY;
    H.toggleClass('sc', y > 40);
    $('.nav').toggleClass('up', y > innerHeight * 0.7 && y > ly + 2 && !H.hasClass('menu'));
    ly = y;
  };
  $(window).on('scroll', onS);
  onS();
  $('[data-y]').text(new Date().getFullYear());

  /* Oversized type that always fits its column */
  const fit = () =>
    $('[data-fit]').each((_, e) => {
      const c = getComputedStyle(e),
        w = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
      const r = document.createRange();
      r.selectNodeContents(e);
      const f = parseFloat(c.fontSize),
        tw = r.getBoundingClientRect().width / (e._s || 1);
      if (tw) e.style.fontSize = Math.min((f * w) / tw, innerHeight * 0.62, innerWidth * 0.4) + 'px';
    });
  fit();
  let rw = innerWidth;
  $(window).on('resize', () => {
    if (innerWidth !== rw) {
      rw = innerWidth;
      fit();
    }
  });

  /* Reveals */
  const reveal = () => {
    if (STILL || RM) return;
    $('[data-a]').each((_, e) => {
      const k = e.dataset.a,
        h = !!$(e).closest('.hero').length,
        st = h ? null : { trigger: e, start: 'top 86%', once: true },
        d = h ? 0.1 : 0;
      if (k === 'lines' || k === 'chars') {
        SplitText.create(e, {
          type: k === 'lines' ? 'lines' : 'words,chars',
          mask: k === 'lines' ? 'lines' : 'words',
          linesClass: 'sl',
          wordsClass: 'sl',
          onSplit(s) {
            return gsap.from(k === 'lines' ? s.lines : s.chars, {
              yPercent: k === 'lines' ? 115 : 120,
              rotate: k === 'lines' ? 0 : 6,
              duration: k === 'lines' ? 1.25 : 1,
              stagger: k === 'lines' ? 0.1 : Math.min(0.035, 0.7 / Math.max(1, s.chars.length)),
              ease: 'expo.out',
              delay: d,
              scrollTrigger: st,
              onComplete() {
                s.revert();
              },
            });
          },
        });
      } else if (k === 'up') gsap.from(e, { y: 54, opacity: 0, duration: 1.2, ease: 'expo.out', delay: h ? 0.45 : 0, scrollTrigger: st });
      else if (k === 'clip') {
        gsap.from(e, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: st });
        gsap.from($(e).find('img'), { scale: 1.35, duration: 1.8, ease: 'expo.out', scrollTrigger: st });
      } else if (k === 'wide') gsap.from(e, { width: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: st });
    });
    $('.hero .btns').each((_, e) =>
      gsap.from($(e).children(), { y: 34, opacity: 0, duration: 1, stagger: 0.09, delay: 0.6, ease: 'expo.out', clearProps: 'all' }),
    );
    $('[data-par]').each((_, e) => {
      const s = +e.dataset.par * 340;
      gsap.fromTo(
        e,
        { y: s * 0.4 },
        { y: -s, ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    });
    $('[data-count]').each((_, e) => {
      const to = parseFloat(String(e.dataset.count).replace(/,/g, '')),
        dc = (String(e.dataset.count).split('.')[1] || '').length,
        o = { v: 0 };
      gsap.to(o, {
        v: to,
        duration: 2.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: e, start: 'top 90%', once: true },
        onUpdate() {
          e.textContent = o.v.toLocaleString('en-US', { minimumFractionDigits: dc, maximumFractionDigits: dc }) + e.dataset.suf;
        },
      });
    });
    $('[data-skew]').each((_, e) => {
      const q = gsap.quickTo(e, 'skewX', { duration: 0.5, ease: 'power3' });
      ScrollTrigger.create({
        onUpdate(s) {
          q(gsap.utils.clamp(-9, 9, s.getVelocity() / -260));
        },
      });
    });
  };

  /* Pointer play */
  if (matchMedia('(hover:hover)').matches && !RM) {
    $('[data-mag]')
      .on('mousemove', function (e) {
        const r = this.getBoundingClientRect();
        gsap.to(this, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.6 });
      })
      .on('mouseleave', function () {
        gsap.to(this, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,.4)' });
      });
    $('[data-tilt]').each((_, e) => {
      gsap.set(e, { transformPerspective: 1200 });
      $(window).on('mousemove', (v) =>
        gsap.to(e, {
          rotateY: (v.clientX / innerWidth - 0.5) * 9,
          rotateX: (0.5 - v.clientY / innerHeight) * 7,
          duration: 1.2,
          ease: 'power3.out',
          overwrite: 'auto',
        }),
      );
    });
  }

  /* Page transitions */
  if (!RM)
    $(document).on('click', 'a[href$=".html"]', function (e) {
      if (e.metaKey || e.ctrlKey || this.target) return;
      e.preventDefault();
      const u = this.href;
      gsap.set('.pt', { autoAlpha: 1, y: innerHeight * 1.01 });
      gsap.to('.pt', {
        y: 0,
        duration: 0.6,
        ease: 'expo.inOut',
        onComplete() {
          location.href = u;
        },
      });
    });
  $(window).on('pageshow', (e) => {
    if (e.originalEvent.persisted) gsap.set('.pt', { autoAlpha: 0 });
  });

  const scenes = () => {
    /* hero: flex */
    (() => {
      if (!$('.h-flex').length) return;
      const L = $('.h-flex .lt'),
        sp = L.children().get();
      const build = () =>
        sp.forEach((s) => {
          const c = s.dataset.c || (s.dataset.c = s.textContent);
          s.textContent = c;
          const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
            t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          v.setAttribute('preserveAspectRatio', 'none');
          t.textContent = c;
          t.setAttribute('style', 'font:800 200px Anybody,sans-serif;text-transform:uppercase');
          v.appendChild(t);
          s.textContent = '';
          s.appendChild(v);
          const b = t.getBBox();
          v.setAttribute('viewBox', b.x + 3 + ' ' + (b.y + b.height * 0.158) + ' ' + Math.max(20, b.width - 6) + ' ' + b.height * 0.69);
        });
      document.fonts.load('800 200px Anybody').then(build, build);
      let mx = 0.3,
        cur = sp.map(() => 1),
        h = 0;
      L.on('pointermove', (e) => {
        const r = L[0].getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width;
        h = 140;
      });
      let a = 0;
      const tick = () => {
        if (h > 0) h--;
        else {
          a += 0.011;
          mx = 0.5 + 0.46 * Math.sin(a);
        }
        sp.forEach((s, i) => {
          const d = Math.abs((i + 0.5) / sp.length - mx),
            t = 0.42 + 2.5 * Math.exp(-d * d * 22);
          cur[i] += (t - cur[i]) * 0.07;
          s.style.flexGrow = cur[i].toFixed(3);
        });
      };
      if (RM || STILL) {
        for (let i = 0; i < 90; i++) tick();
      } else gsap.ticker.add(tick);
    })();
    /* section: wheel */
    (() => {
      if (!$('.s-wheel').length) return;
      $('.s-wheel').each((_, s) => {
        const c = $(s).find('.ci'),
          b = c.children(),
          t = $(s).find('.ts>div');
        let i = 0,
          r = 0,
          tm;
        const pl = () => {
          const R = c.width() / 2;
          b.each((k, e) => {
            const a = k * 60 - 60 + r;
            gsap.set(e, { x: Math.cos(a * 0.01745) * R, y: Math.sin(a * 0.01745) * R });
          });
        };
        const o = { r: 0 };
        const go = (k) => {
          let d = ((i - k) * 60) % 360;
          if (d > 180) d -= 360;
          if (d < -180) d += 360;
          i = k;
          b.removeClass('on').eq(k).addClass('on');
          t.removeClass('on').eq(k).addClass('on');
          gsap.to(o, {
            r: o.r + d,
            duration: 1.1,
            ease: 'expo.out',
            onUpdate() {
              r = o.r;
              pl();
            },
          });
        };
        pl();
        $(window).on('resize', pl);
        b.on('click', function () {
          clearInterval(tm);
          go(b.index(this));
        });
        if (!RM && !STILL) tm = setInterval(() => go((i + 1) % 6), 3200);
      });
    })();
    /* section: gzoom */
    (() => {
      if (!$('.s-gz').length) return;
      if (!RM && !STILL)
        $('.s-gz').each((_, s) => {
          gsap
            .timeline({ scrollTrigger: { trigger: s, start: 'top top', end: '+=110%', pin: $(s).find('.pin')[0], scrub: 0.5 } })
            .from($(s).find('.gr'), { scale: 3.12, ease: 'power1.inOut' }, 0)
            .fromTo($(s).find('.ov'), { autoAlpha: 1 }, { autoAlpha: 0, scale: 0.7, duration: 0.32 }, 0);
        });
      if (STILL) $('.s-gz .ov').hide();
    })();
    /* section: ctabig */
    (() => {
      if (!$('.s-ctabig').length) return;
      if (!RM && !STILL)
        $('.s-ctabig .fr').each((_, f) =>
          gsap.fromTo(
            f,
            { clipPath: 'inset(14% 12% 14% 12% round 40px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 0px)',
              ease: 'none',
              scrollTrigger: { trigger: f, start: 'top 85%', end: 'top 10%', scrub: true },
            },
          ),
        );
    })();
    /* section: scrub */
    (() => {
      if (!$('.s-scrub').length) return;
      $('[data-scrub]').each((i, e) => {
        if (STILL || RM) return;
        const s = SplitText.create(e, { type: 'words' });
        gsap.fromTo(
          s.words,
          { opacity: 0.14 },
          { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: e, start: 'top 82%', end: 'bottom 45%', scrub: 0.4 } },
        );
      });
    })();
    /* section: voice */
    (() => {
      if (!$('.s-voice').length) return;
      $('.s-voice').each((_, s) => {
        const q = $(s).find('blockquote');
        let i = 0;
        const go = (d) => {
          i = (i + d + q.length) % q.length;
          q.removeClass('on').eq(i).addClass('on');
          if (RM || STILL) return;
          const p = q.eq(i).find('p')[0];
          const t = SplitText.create(p, { type: 'words', aria: 'none' });
          gsap.from(t.words, {
            opacity: 0,
            y: 26,
            filter: 'blur(8px)',
            stagger: 0.022,
            duration: 0.7,
            ease: 'power3.out',
            onComplete() {
              t.revert();
            },
          });
        };
        $(s)
          .find('.nx')
          .on('click', () => go(1));
        $(s)
          .find('.pv')
          .on('click', () => go(-1));
      });
    })();
    /* section: booking */
    (() => {
      if (!$('.s-book').length) return;
      $('.s-book').each((_, s) => {
        const q = (k) => $(s).find(k),
          n = new Date();
        let y = n.getFullYear(),
          m = n.getMonth(),
          d = null,
          t = null;
        const up = () => {
          if (d)
            q('.sm').text(
              d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (t ? ' at ' + t : '. Now pick a time.'),
            );
          q('.go').prop('disabled', !(d && t));
        };
        const dr = () => {
          q('.hd2 b').text(new Date(y, m).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
          const b = q('.dy').empty(),
            f = (new Date(y, m, 1).getDay() + 6) % 7,
            l = new Date(y, m + 1, 0).getDate();
          for (let i = 0; i < f; i++) b.append('<span></span>');
          for (let i = 1; i <= l; i++) {
            const D = new Date(y, m, i);
            $('<button type="button">')
              .text(i)
              .prop('disabled', D < new Date(n.getFullYear(), n.getMonth(), n.getDate()))
              .on('click', function () {
                b.children().removeClass('on');
                $(this).addClass('on');
                d = D;
                up();
              })
              .appendTo(b);
          }
        };
        q('.pm').on('click', () => {
          if (--m < 0) {
            m = 11;
            y--;
          }
          dr();
        });
        q('.nm').on('click', () => {
          if (++m > 11) {
            m = 0;
            y++;
          }
          dr();
        });
        q('.tm button').on('click', function () {
          q('.tm button').removeClass('on');
          t = $(this).addClass('on').text();
          up();
        });
        q('.go').on('click', () => toast('Requested: ' + q('.sm').text()));
        dr();
      });
    })();
    /* section: faq */
    (() => {
      if (!$('.s-faq').length) return;
      $('.s-faq details').on('toggle', function () {
        if (this.open) $(this).siblings('details').prop('open', false);
      });
    })();
    /* section: drag */
    (() => {
      if (!$('.s-drag').length) return;
      $('.s-drag .tr').each((_, t) => {
        let d = null,
          v = 0;
        $(t).on('pointerdown', (e) => {
          if (e.pointerType !== 'mouse') return;
          d = e.clientX;
          v = 0;
          $(t).addClass('dr');
        });
        $(window)
          .on('pointermove', (e) => {
            if (d === null) return;
            v = d - e.clientX;
            d = e.clientX;
            t.scrollLeft += v;
          })
          .on('pointerup', () => {
            if (d === null) return;
            d = null;
            $(t).removeClass('dr');
            const k = () => {
              v *= 0.94;
              t.scrollLeft += v;
              if (Math.abs(v) > 0.4) requestAnimationFrame(k);
            };
            k();
          });
        if (!RM && !STILL)
          gsap.fromTo(
            t,
            { x: innerWidth * 0.12 },
            { x: 0, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
          );
      });
    })();
  };
  const start = () => {
    fit();
    scenes();
    reveal();
    ScrollTrigger.refresh();
    window.__ready = 1;
  };
  const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1600))]);
  if (STILL || RM || !$('.loader').length) {
    $('.loader').remove();
    fonts.then(start);
  } else {
    const tl = gsap.timeline({
      paused: true,
      onComplete() {
        $('.loader').remove();
      },
    });
    tl.from('.loader .mk', { scale: 0, rotation: -180, duration: 0.8, ease: 'back.out(1.6)' })
      .to('.loader .mk', { scale: 60, opacity: 0, duration: 0.8, ease: 'power3.in' })
      .to('.loader', { opacity: 0, duration: 0.25 }, '-=.2');
    fonts.then(() => {
      tl.play();
      setTimeout(start, 1150);
    });
  }
});
