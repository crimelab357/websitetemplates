/* Bridle & Thorn — interactions. jQuery + GSAP. Template by CRIMELAB357 */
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
    /* hero: gravity */
    (() => {
      if (!$('.h-grav').length) return;
      const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint } = Matter,
        pit = $('.h-grav .pit')[0],
        el = $('.h-grav .k').get();
      const eng = Engine.create({ gravity: { y: 1.1 } });
      let W = pit.clientWidth,
        Hh = pit.clientHeight;
      const wl = (x, y, w, h) => Bodies.rectangle(x, y, w, h, { isStatic: true });
      Composite.add(eng.world, [wl(W / 2, Hh + 40, W * 3, 80), wl(-40, Hh / 2 - 800, 80, Hh * 4), wl(W + 40, Hh / 2 - 800, 80, Hh * 4)]);
      const use = innerWidth < 700 ? el.filter((_, i) => i < 8 || i > 12) : el;
      el.filter((e) => !use.includes(e)).forEach((e) => e.remove());
      const bs = use.map((e, i) => {
        const w = e.offsetWidth,
          h = e.offsetHeight,
          b = Bodies.rectangle(W * (0.12 + 0.76 * ((i * 0.618) % 1)), -120 - i * 85, w, h, {
            chamfer: { radius: h / 2 - 1 },
            restitution: 0.42,
            friction: 0.3,
            density: 0.0012,
          });
        Body.setAngle(b, (i % 2 ? 1 : -1) * 0.5);
        b.e = e;
        b.w = w;
        b.h = h;
        return b;
      });
      Composite.add(eng.world, bs);
      const dr = () =>
        bs.forEach(
          (b) =>
            (b.e.style.transform =
              'translate(' +
              (b.position.x - b.w / 2).toFixed(1) +
              'px,' +
              (b.position.y - b.h / 2).toFixed(1) +
              'px) rotate(' +
              b.angle.toFixed(3) +
              'rad)'),
        );
      if (RM || STILL) {
        for (let i = 0; i < 620; i++) Engine.update(eng, 1000 / 60);
        dr();
      } else {
        let dn = null,
          m = { x: 0, y: 0 };
        $(pit).on('pointerdown', (e) => {
          const r = pit.getBoundingClientRect();
          m = { x: e.clientX - r.left, y: e.clientY - r.top };
          dn = bs.find((b) => b.e === $(e.target).closest('.k')[0]);
        });
        $(window)
          .on('pointermove', (e) => {
            const r = pit.getBoundingClientRect();
            m = { x: e.clientX - r.left, y: e.clientY - r.top };
          })
          .on('pointerup pointercancel', () => (dn = null));
        gsap.ticker.add(() => {
          if (scrollY > innerHeight) return;
          if (dn) Body.setVelocity(dn, { x: (m.x - dn.position.x) * 0.2, y: (m.y - dn.position.y) * 0.2 });
          Engine.update(eng, 1000 / 60);
          dr();
        });
      }
    })();
    /* section: hpan */
    (() => {
      if (!$('.s-hpan').length) return;
      if (innerWidth > 820 && !RM && !STILL)
        $('.s-hpan').each((_, s) => {
          const t = $(s).find('.tr')[0],
            d = () => t.scrollWidth - innerWidth;
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: s,
              start: 'top top',
              end: () => '+=' + d(),
              pin: $(s).find('.pin')[0],
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });
          tl.to(t, { x: () => -d(), ease: 'none' }, 0)
            .to($(s).find('.bar i'), { scaleX: 1, ease: 'none' }, 0)
            .fromTo($(s).find('figure img'), { xPercent: 0 }, { xPercent: -10, ease: 'none' }, 0);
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
    /* section: rows */
    (() => {
      if (!$('.s-rows').length) return;
      $('.s-rows li a').on('mousemove', function (e) {
        const r = this.getBoundingClientRect();
        gsap.to($(this).find('.fl'), {
          x: (e.clientX - r.left - r.width * 0.46) * 0.35,
          rotation: (e.movementX || 0) * 0.7,
          duration: 0.9,
          ease: 'expo.out',
        });
      });
    })();
    /* section: steps */
    (() => {
      if (!$('.s-steps').length) return;
      if (!RM && !STILL)
        gsap.utils
          .toArray('.s-steps ol')
          .forEach((l) =>
            gsap.fromTo(
              l,
              { '--p': 0 },
              { '--p': 1, ease: 'none', scrollTrigger: { trigger: l, start: 'top 65%', end: 'bottom 65%', scrub: true } },
            ),
          );
    })();
    /* section: fan */
    (() => {
      if (!$('.s-fan').length) return;
      if (!RM && !STILL)
        $('.s-fan .fn').each((_, f) =>
          gsap.from($(f).children(), {
            rotation: 0,
            y: 200,
            opacity: 0,
            duration: 1.4,
            stagger: 0.06,
            ease: 'expo.out',
            clearProps: 'all',
            scrollTrigger: { trigger: f, start: 'top 78%' },
          }),
        );
    })();
    /* image viewer */
    (() => {
      $('[data-lb]').each((_, g) => {
        const a = $(g).find('[data-full]');
        let i = 0,
          l;
        const mk = () => {
          l = $(
            '<div class="lb" role="dialog" aria-modal="true" aria-label="Image viewer"><header><span></span><button class="x" aria-label="Close">×</button></header><figure><img alt=""></figure><footer><button class="p" aria-label="Previous">←</button><b></b><button class="n" aria-label="Next">→</button></footer></div>',
          ).appendTo('body');
          l.find('.x').on('click', () => l.removeClass('on'));
          l.find('.p').on('click', () => go(i - 1));
          l.find('.n').on('click', () => go(i + 1));
          $(document).on('keydown', (e) => {
            if (!l.hasClass('on')) return;
            if (e.key === 'Escape') l.removeClass('on');
            if (e.key === 'ArrowRight') go(i + 1);
            if (e.key === 'ArrowLeft') go(i - 1);
          });
        };
        const go = (k) => {
          i = (k + a.length) % a.length;
          const e = a.eq(i);
          l.find('img').attr({ src: e.find('img').attr('src'), alt: e.find('img').attr('alt') });
          gsap.fromTo(l.find('img'), { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' });
          l.find('b').text(e.find('span').text());
          l.find('header span').text(i + 1 + ' / ' + a.length);
        };
        a.on('click', function () {
          if (!l) mk();
          go(a.index(this));
          l.addClass('on').find('.x').trigger('focus');
        });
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
