/* v2: motion layer. Everything stops for prefers-reduced-motion. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hero video + pause control */
  const video = $('[data-hero-video]');
  const vbtn = $('[data-video-toggle]');
  if (video && vbtn) {
    const label = vbtn.querySelector('.sr-only');
    const setState = (paused) => {
      vbtn.setAttribute('aria-pressed', String(paused));
      vbtn.classList.toggle('is-paused', paused);
      label.textContent = paused ? 'הפעלת הסרטון' : 'עצירת הסרטון';
    };
    if (reduce) { video.autoplay = false; video.pause(); setState(true); }
    vbtn.addEventListener('click', () => {
      if (video.paused) { video.play(); setState(false); } else { video.pause(); setState(true); }
    });
  }

  if (reduce) return;
  document.documentElement.classList.add('v2-motion');

  /* reveal with stagger */
  const groups = [
    ['.cats__list > li', 90], ['.field-grid > li', 110], ['.about__facts > li', 100],
    ['.hero__facts > div', 90], ['.steps > li', 120], ['.band', 0],
    ['.mcard, .mtile', 80], ['.bags-grid > li', 70],
  ];
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-up'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  groups.forEach(([sel, step]) => $$(sel).forEach((el, i) => {
    el.classList.add('rise'); el.style.setProperty('--d', (i * step) + 'ms'); io.observe(el);
  }));

  /* count up for numbers in the facts */
  $$('.hero__facts dt bdi').forEach((b) => {
    const m = b.textContent.match(/^(\D*)(\d+)(\D*)$/);
    if (!m) return;
    const [, pre, num, post] = m; const end = +num;
    const run = () => {
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 1400);
        b.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3))) + post;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const o = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { run(); o.disconnect(); } }));
    o.observe(b);
  });

  /* client logos: gentle endless marquee */
  const list = $('.clients__list');
  if (list) {
    const track = document.createElement('div');
    track.className = 'marquee';
    list.parentNode.insertBefore(track, list);
    track.appendChild(list);
    const clone = list.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    $$('img', clone).forEach((i) => i.setAttribute('alt', ''));
    track.appendChild(clone);
    track.classList.add('is-on');
  }

  /* products: walk through the range, from the big bag to the thread, until someone touches it */
  const explorer = $('[data-explorer]');
  if (explorer) {
    const tabs = $$('[role="tab"]', explorer);
    let timer = null, stopped = false, visible = false;
    const next = () => {
      const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
      tabs[(i + 1) % tabs.length].click();
    };
    const start = () => { if (!stopped && !timer) timer = setInterval(next, 4200); };
    const stop = () => { clearInterval(timer); timer = null; };
    ['pointerdown', 'keydown', 'focusin'].forEach((ev) => explorer.addEventListener(ev, () => { stopped = true; stop(); }));
    explorer.addEventListener('mouseenter', stop);
    explorer.addEventListener('mouseleave', () => { if (visible) start(); });
    new IntersectionObserver((ents) => ents.forEach((e) => { visible = e.isIntersecting; if (visible) start(); else stop(); }), { threshold: 0.15 }).observe(explorer);
  }

  /* soft parallax on the wide media */
  const par = $$('.band__img img, .hero__photo video');
  if (par.length) {
    let ticking = false;
    const upd = () => {
      ticking = false;
      par.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        el.style.transform = `translate3d(0, ${(p * -40).toFixed(1)}px, 0) scale(1.12)`;
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
})();
