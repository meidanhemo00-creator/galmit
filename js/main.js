/* חמו גלמית · landing page interactions (no dependencies) */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMQ = matchMedia('(max-width: 759px)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- Category data (verified against galmit.co.il) ---------- */
  const CATEGORIES = {
    bulk: {
      page: '/big-bag', name: 'ביג בג', tag: 'FIBC · BIG BAG', cta: 'ביג בג',
      desc: 'ביג בג (שקי ענק) לאריזה ולשינוע של חומרים בכמויות גדולות. כל שק נבנה לפי מה שאתם צריכים, עד רמת התפר העליון.',
      opts: ['מידה ומבנה בהתאמה אישית', 'עם או בלי פיות מילוי וריקון', 'בד לבן או בד בצבע', 'פוליפרופילן ארוג ולא ממוחזר, עם הגנת UV מובנית', 'הדפסה איכותית על השק']
    },
    valve: {
      page: '/valve-bags', name: 'שקי פייה', tag: 'VALVE BAG', cta: 'שקי פייה',
      desc: 'שקי פייה (VALVE) למילוי מהיר ונקי במכונה, במגוון מידות.',
      opts: ['תחתית מרובעת שעומדת יציב על המשטח', 'בד ארוג לא ממוחזר', 'הדפסה איכותית, עם אפשרות ללמינציה']
    },
    pp: {
      page: '/pp-woven-bags', name: 'שקי פוליפרופילן', tag: 'PP WOVEN SACK', cta: 'שקי פוליפרופילן',
      desc: 'שקים ארוגים מפוליפרופילן לאריזה ולשינוע של חומרים בכמויות קטנות יותר.',
      opts: ['מגוון מידות לפי צורכי הלקוח', 'מגוון משקלים', 'בד פוליפרופילן ארוג', 'אפשרות ללמינציה מודפסת, למראה חד וצבעוני']
    },
    coal: {
      page: '/charcoal-bags', name: 'שקי פחם', tag: 'CHARCOAL BAG', cta: 'שקי פחם',
      desc: 'שקי פחם במגוון מידות, למשקלים שונים, זמינים במלאי השוטף.',
      opts: ['ידית אחיזה בשקים עד 4 ק״ג', 'גרפיקה בעיצוב אישי, בלי עלות', 'מגוון מידות במלאי']
    },
    thread: {
      page: '/sewing-thread', name: 'חוטי תפירה', tag: 'SEWING THREAD', cta: 'חוטי תפירה',
      desc: 'חוטי פוליאתילן לתפירת שקים, למכונות ידניות ואוטומטיות.',
      opts: ['מגוון משקלים במלאי', 'צבעים שונים לפי הזמנה']
    }
  };
  const ORDER = Object.keys(CATEGORIES);

  /* ---------- Header ---------- */
  const header = $('[data-header]');
  const menuBtn = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');

  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) menu.querySelector('a')?.focus();
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const h = a.getAttribute('href') || '';
    const t = h.startsWith('#') && h.length > 1 ? $(h) : null;
    if (t) {
      e.preventDefault();
      setMenu(false);
      requestAnimationFrame(() => { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); history.replaceState(null, '', h); });
    } else setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });
  mobileMQ.addEventListener?.('change', () => setMenu(false));

  // Active nav link
  const navLinks = $$('.nav__list a');
  const navTargets = navLinks.map((a) => { const h = a.getAttribute('href') || ''; return h.startsWith('#') && h.length > 1 ? $(h) : null; }).filter(Boolean);
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navTargets.forEach((t) => navIO.observe(t));

  /* ---------- Hero ---------- */
  const hero = $('[data-hero]');
  const heroArt = $('.hero__media', hero);
  const ready = () => { hero.classList.add('is-ready'); heroArt?.classList.add('is-drawn'); };
  requestAnimationFrame(() => requestAnimationFrame(ready));
  $$('[data-reveal]', hero).forEach((el) => el.classList.add('is-in'));

  // Technical layer follows the mobile crop of the image

  // Gentle pointer depth
  const layers = $$('[data-depth]', hero);
  let raf = 0;
  hero.addEventListener('pointermove', (e) => {
    if (reduceMotion.matches || !finePointer.matches) return;
    const r = hero.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - .5;
    const dy = (e.clientY - r.top) / r.height - .5;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      layers.forEach((l) => {
        const d = parseFloat(l.dataset.depth);
        l.style.transform = `translate3d(${(-dx * 14 * d).toFixed(2)}px, ${(-dy * 10 * d).toFixed(2)}px, 0)`;
      });
    });
  });
  hero.addEventListener('pointerleave', () => layers.forEach((l) => { l.style.transform = ''; }));

  // Hotspots
  const hotspotBtns = $$('[data-hotspot]');
  const closeHotspots = (except) => hotspotBtns.forEach((b) => {
    if (b === except) return;
    b.setAttribute('aria-expanded', 'false');
    $('#' + b.getAttribute('aria-controls')).hidden = true;
  });
  hotspotBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = $('#' + btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') !== 'true';
      closeHotspots(btn);
      btn.setAttribute('aria-expanded', String(open));
      card.hidden = !open;
      if (open) {
        const spot = btn.parentElement;
        spot.classList.remove('hotspot--flip');
        const rr = card.getBoundingClientRect();
        if (rr.right > window.innerWidth - 12) spot.classList.add('hotspot--flip');
      }
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.hotspot')) closeHotspots(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = hotspotBtns.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (open) { closeHotspots(); open.focus(); }
  });

  /* ---------- Scroll reveals ---------- */
  const revealEls = $$('.section-head, .about__text, .about__figure, .explorer, .finder__head, .finder__grid, .mtile, .config, .step, .faq__head, .accordion, .contact__intro, .contact__form');
  revealEls.forEach((el) => el.classList.add('reveal'));
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
  revealEls.forEach((el) => revealIO.observe(el));

  /* ---------- Illustrations draw in once when they enter the viewport ---------- */
  const ilIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-drawn'); ilIO.unobserve(en.target); }
    });
  }, { threshold: .25 });
  $$('.il-anim').forEach((el) => { if (!el.closest('[data-explorer]')) ilIO.observe(el); });
  const exIO = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) {
      $('[data-explorer] .pv.is-active')?.classList.add('is-drawn');
      exIO.disconnect();
    }
  }, { threshold: .3 });
  exIO.observe($('[data-explorer] .explorer__visual'));

  /* ---------- Contact form references (used by explorer + finder) ---------- */
  const form = $('[data-contact-form]');
  const fNeed = $('#f-need');
  const setCategory = (name) => { if (name && !fNeed.value.trim()) fNeed.value = `${name}. `; };

  /* ---------- Product explorer ---------- */
  const explorer = $('[data-explorer]');
  const tabs = $$('[role="tab"]', explorer);
  const panel = $('[data-panel]', explorer);
  const info = $('.explorer__info', explorer);
  const counter = $('[data-counter]', explorer);
  let current = 'bulk';
  let swapTimer = 0;

  const renderInfo = (key) => {
    const c = CATEGORIES[key];
    $('[data-field="tag"]', info).textContent = c.tag;
    $('[data-field="name"]', info).textContent = c.name;
    $('[data-field="desc"]', info).textContent = c.desc;
    $('[data-field="cta"]', info).textContent = c.cta;
    $('[data-field="page"]', info).href = c.page;
    $('[data-field="pname"]', info).textContent = c.name;
    const ul = $('[data-field="opts"]', info);
    ul.replaceChildren(...c.opts.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  };

  const selectCategory = (key, { focus = false } = {}) => {
    if (!CATEGORIES[key]) return;
    tabs.forEach((t) => {
      const on = t.dataset.cat === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panel.setAttribute('aria-labelledby', 'tab-' + key);
    if (key === current) return;
    current = key;
    $$('[data-visual-for]', explorer).forEach((v) => {
      const on = v.dataset.visualFor === key;
      v.classList.toggle('is-active', on);
      v.classList.remove('is-drawn');
      if (on) requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('is-drawn')));
    });
    counter.textContent = String(ORDER.indexOf(key) + 1).padStart(2, '0');
    clearTimeout(swapTimer);
    if (reduceMotion.matches) { renderInfo(key); return; }
    info.classList.add('is-swapping');
    swapTimer = setTimeout(() => { renderInfo(key); info.classList.remove('is-swapping'); }, 220);
  };

  tabs.forEach((t) => t.addEventListener('click', () => selectCategory(t.dataset.cat)));
  explorer.querySelector('[role="tablist"]').addEventListener('keydown', (e) => {
    const i = ORDER.indexOf(current);
    const map = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: 1, ArrowRight: -1 }; // RTL: left moves forward
    let next = null;
    if (e.key in map) next = ORDER[(i + map[e.key] + ORDER.length) % ORDER.length];
    if (e.key === 'Home') next = ORDER[0];
    if (e.key === 'End') next = ORDER[ORDER.length - 1];
    if (next) { e.preventDefault(); selectCategory(next, { focus: true }); }
  });

  $('[data-inquire]', explorer).addEventListener('click', () => {
    const name = CATEGORIES[current].name;
    setCategory(name);
  });

  // Links elsewhere that point at a category
  $$('[data-select-category]').forEach((a) => a.addEventListener('click', () => {
    const key = a.dataset.selectCategory;
    selectCategory(key);
    if (a.getAttribute('href') === '#contact') setCategory(CATEGORIES[key].name);
  }));

  /* ---------- Finder: 3 steps -> ready WhatsApp message to Amit ---------- */
  const finder = $('[data-finder]');
  if (finder) {
  const fForm = $('[data-finder-form]', finder);
  const steps = $$('.finder__step', finder);
  const summary = $('.finder__summary', finder);
  const progress = $$('[data-progress]', finder);
  const backBtn = $('[data-finder-back]', finder);
  const nextBtn = $('[data-finder-next]', finder);
  const nav = $('[data-finder-nav]', finder);
  const status = $('[data-finder-status]', finder);
  const numEl = $('[data-finder-num]', finder);
  const view = $('[data-stage-view]', finder);
  const stageName = $('[data-stage-name]', finder);
  const tag = $('[data-tag]', finder);
  const WA_NUMBER = '97286167890';
  const ART = { 'ביג בג': 'bulk', 'הכל': 'bulk', 'שקי פייה': 'pp', 'שקי פוליפרופילן': 'pp', 'שקי פחם': 'coal', 'חוטי תפירה': 'thread' };
  const fdName = $('#fd-name'), fdCompany = $('#fd-company'), fdQty = $('#fd-qty');
  const fdErr = $('[data-fd-err]', finder);
  let stepIdx = 0;
  let logoURL = '';

  const picked = (name) => $$(`input[name="${name}"]:checked`, fForm).map((i) => i.value);
  // "הכל" stands for every option; show it as such in the message
  const pickedText = (name) => {
    const v = picked(name);
    if (!v.includes('הכל')) return v.join(', ');
    return name === 'product' ? 'כל המוצרים' : v.filter((x) => x !== 'הכל').join(', ');
  };
  const stepValid = (i) => {
    if (i === 0) return picked('product').length > 0;
    if (i === 1) return picked('material').length > 0;
    if (i === 2) return fdName.value.trim().length >= 2;
    return true;
  };

  const message = () => {
    const lines = ['היי, הגעתי מהאתר של חמו גלמית.', `שם: ${fdName.value.trim()}`];
    if (fdCompany.value.trim()) lines.push(`חברה: ${fdCompany.value.trim()}`);
    lines.push(`מתעניינים ב: ${pickedText('product')}`);
    lines.push(`אורזים: ${pickedText('material')}`);
    if (fdQty.value.trim()) lines.push(`כמות משוערת: ${fdQty.value.trim()}`);
    if (logoURL) lines.push('יש לנו לוגו, אשלח אותו כאן.');
    return lines.join('\n');
  };

  const updateNav = () => {
    nextBtn.disabled = !stepValid(stepIdx);
    status.textContent = stepIdx === 2 ? 'שלב 3 מתוך 3' : (nextBtn.disabled ? 'בחרו תשובה כדי להמשיך' : `שלב ${stepIdx + 1} מתוך 3`);
    nextBtn.textContent = stepIdx === 2 ? 'הכנת ההודעה' : 'המשך';
  };

  const showStep = (i) => {
    stepIdx = i;
    steps.forEach((s, k) => { s.hidden = k !== i; s.classList.toggle('is-active', k === i); });
    summary.hidden = i < steps.length;
    nav.hidden = i >= steps.length;
    backBtn.hidden = i === 0;
    progress.forEach((p, k) => {
      p.classList.toggle('is-current', k === i);
      p.classList.toggle('is-done', k < i);
    });
    numEl.textContent = String(Math.min(i + 1, 3)).padStart(2, '0');
    tag.classList.toggle('is-ready', i >= steps.length);
    if (i < steps.length) {
      updateNav();
    } else {
      const text = message();
      $('[data-wa-preview]', summary).textContent = text;
      $('[data-wa-send]', summary).href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
      summary.focus({ preventScroll: true });
    }
  };

  // Live brief: the tag fills and the stage draws the likely packaging as answers come in
  const renderLive = (changed) => {
    const vals = { product: pickedText('product'), material: pickedText('material'), company: fdCompany.value.trim() };
    Object.entries(vals).forEach(([k, val]) => {
      const dd = $(`[data-sum="${k}"]`, tag);
      const v = val || '—';
      if (dd.textContent !== v) {
        dd.textContent = v;
        const row = dd.parentElement;
        if (k === changed) { row.classList.remove('is-new'); void row.offsetWidth; row.classList.add('is-new'); }
      }
    });
    const first = picked('product').find((v) => ART[v]);
    const key = ART[first] || (logoURL ? 'bulk' : 'none');
    if (view.dataset.current !== key) {
      view.dataset.current = key;
      $$('[data-art]', view).forEach((a) => {
        a.classList.remove('is-drawn');
        if (a.dataset.art === key) requestAnimationFrame(() => requestAnimationFrame(() => a.classList.add('is-drawn')));
      });
    }
    stageName.textContent = first ? (first === 'הכל' ? 'כל המשפחות' : first) : (picked('product').length ? 'נבחר יחד עם הצוות' : 'עוד לא נבחר');
    const KIND = { 'ביג בג': 'bulk', 'הכל': 'bulk', 'שקי פייה': 'valve', 'שקי פוליפרופילן': 'pp', 'שקי פחם': 'coal' };
    bag3d.dataset.kind = KIND[first] || 'bulk';
    // thread is not a bag: no 360 view for it
    const isThread = first === 'חוטי תפירה';
    modeBtn.disabled = isThread;
    if (isThread && view.dataset.mode === '3d') setMode(false);
  };

  // 360 mockup: a CSS 3D bag you can spin, with a logo you can drag and resize
  const bag3d = $('[data-bag3d]', finder);
  const spin = $('[data-spin]', bag3d);
  const modeBtn = $('[data-mode3d]', finder);
  const autoBtn = $('[data-autospin]', finder);
  const sizeBox = $('[data-logosize]', finder);
  const sizeInput = $('[data-logo-size]', finder);
  const logo3d = $('[data-logo3d]', bag3d);
  let rx = -14, ry = -32, spinning = false, spinRaf = 0;
  const applyRot = () => { spin.style.setProperty('--rx', `${rx}deg`); spin.style.setProperty('--ry', `${ry}deg`); };
  const setMode = (on) => {
    view.dataset.mode = on ? '3d' : '2d';
    modeBtn.setAttribute('aria-pressed', String(on));
    autoBtn.hidden = !on;
    if (!on) setSpin(false);
  };
  const setSpin = (on) => {
    spinning = on; autoBtn.setAttribute('aria-pressed', String(on));
    autoBtn.textContent = on ? 'עצירת סיבוב' : 'סיבוב אוטומטי';
    cancelAnimationFrame(spinRaf);
    if (on) { const tick = () => { ry -= .45; applyRot(); spinRaf = requestAnimationFrame(tick); }; spinRaf = requestAnimationFrame(tick); }
  };
  modeBtn.addEventListener('click', () => setMode(view.dataset.mode !== '3d'));
  autoBtn.addEventListener('click', () => setSpin(!spinning));
  // drag to rotate
  let drag = null;
  bag3d.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-logo3d]')) return;
    drag = { x: e.clientX, y: e.clientY, rx, ry }; bag3d.setPointerCapture(e.pointerId); bag3d.classList.add('is-dragging'); setSpin(false);
  });
  bag3d.addEventListener('pointermove', (e) => {
    if (!drag) return;
    ry = drag.ry + (e.clientX - drag.x) * .5;
    rx = Math.max(-40, Math.min(12, drag.rx - (e.clientY - drag.y) * .3));
    applyRot();
  });
  const endDrag = () => { drag = null; bag3d.classList.remove('is-dragging'); };
  bag3d.addEventListener('pointerup', endDrag); bag3d.addEventListener('pointercancel', endDrag);
  bag3d.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -15, ArrowRight: 15 }[e.key];
    if (step) { e.preventDefault(); setSpin(false); ry += step; applyRot(); }
  });
  // drag the logo on the front face
  let lx = 50, ly = 56, ldrag = null;
  const applyLogo = () => { logo3d.style.setProperty('--lx', `${lx}%`); logo3d.style.setProperty('--ly', `${ly}%`); logo3d.style.setProperty('--ls', String(sizeInput.value / 100)); };
  logo3d.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); setSpin(false);
    const face = logo3d.parentElement;
    ldrag = { x: e.clientX, y: e.clientY, lx, ly, w: face.offsetWidth, h: face.offsetHeight, flip: Math.cos(ry * Math.PI / 180) < 0 ? -1 : 1 };
    logo3d.setPointerCapture(e.pointerId); logo3d.classList.add('is-dragging');
  });
  logo3d.addEventListener('pointermove', (e) => {
    if (!ldrag) return;
    lx = Math.max(8, Math.min(92, ldrag.lx + (e.clientX - ldrag.x) / ldrag.w * 100 * ldrag.flip));
    ly = Math.max(10, Math.min(92, ldrag.ly + (e.clientY - ldrag.y) / ldrag.h * 100));
    applyLogo();
  });
  const endLogo = () => { ldrag = null; logo3d.classList.remove('is-dragging'); };
  logo3d.addEventListener('pointerup', endLogo); logo3d.addEventListener('pointercancel', endLogo);
  sizeInput.addEventListener('input', applyLogo);
  applyRot(); applyLogo(); setMode(false);

  // Logo try-on: local preview only, nothing is uploaded
  const stage = $('.fstage', finder);
  const logoInput = $('[data-logo-input]', finder);
  const logoClear = $('[data-logo-clear]', finder);
  const logoLabel = $('[data-logo-label]', finder);
  const logoNote = $('[data-logo-note]', finder);
  const setLogo = (url) => {
    if (logoURL) URL.revokeObjectURL(logoURL);
    logoURL = url;
    $$('.il-logo image', stage).forEach((im) => { if (url) im.setAttribute('href', url); else im.removeAttribute('href'); });
    stage.classList.toggle('has-logo', !!url);
    logo3d.hidden = !url; sizeBox.hidden = !url;
    if (url) { $('img', logo3d).src = url; setMode(true); rx = -10; ry = -18; applyRot(); }
    else $('img', logo3d).removeAttribute('src');
    logoClear.hidden = !url;
    logoLabel.textContent = url ? 'החלפת לוגו' : 'העלו לוגו וראו אותו על השק';
    if (url && view.dataset.current === 'none') { view.dataset.current = 'bulk'; $('[data-art="bulk"]', view).classList.add('is-drawn'); stageName.textContent = 'ביג בג, להמחשה'; }
  };
  logoInput.addEventListener('change', () => {
    const file = logoInput.files[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(file.type)) { logoNote.textContent = 'אפשר להעלות PNG, JPG, SVG או WEBP.'; return; }
    if (file.size > 5 * 1024 * 1024) { logoNote.textContent = 'הקובץ גדול מ-5MB. נסו קובץ קטן יותר.'; return; }
    logoNote.textContent = 'הקובץ נשאר אצלכם בדפדפן ולא נשלח. ההדמיה להמחשה בלבד. את הלוגו אפשר לשלוח לעמית בווטסאפ.';
    setLogo(URL.createObjectURL(file));
  });
  logoClear.addEventListener('click', () => { logoInput.value = ''; setLogo(''); logoInput.focus(); });

  // Checkbox groups: "הכל" toggles every option; "עוד לא יודעים" is exclusive
  fForm.addEventListener('change', (e) => {
    const input = e.target;
    if (input.type !== 'checkbox') return;
    const group = $$(`input[name="${input.name}"]`, fForm);
    const all = group.find((i) => 'all' in i.dataset);
    const none = group.find((i) => 'none' in i.dataset);
    const regular = group.filter((i) => i !== all && i !== none);
    if (input === all) { regular.forEach((i) => { i.checked = all.checked; }); if (none && all.checked) none.checked = false; }
    else if (input === none) { if (none.checked) { regular.forEach((i) => { i.checked = false; }); if (all) all.checked = false; } }
    else {
      if (none && input.checked) none.checked = false;
      if (all) all.checked = regular.every((i) => i.checked);
    }
    renderLive(input.name);
    updateNav();
  });
  fForm.addEventListener('input', (e) => {
    if (e.target.type !== 'text') return;
    if (e.target === fdName && fdName.value.trim().length >= 2) { fdErr.textContent = ''; fdName.setAttribute('aria-invalid', 'false'); }
    renderLive(e.target === fdCompany ? 'company' : '');
    updateNav();
  });
  const goNext = () => {
    if (!stepValid(stepIdx)) {
      if (stepIdx === 2) { fdErr.textContent = 'נא למלא שם.'; fdName.setAttribute('aria-invalid', 'true'); fdName.focus(); }
      return;
    }
    showStep(stepIdx + 1);
    if (stepIdx < steps.length) steps[stepIdx].querySelector('input')?.focus({ preventScroll: true });
  };
  nextBtn.addEventListener('click', goNext);
  fForm.addEventListener('submit', (e) => { e.preventDefault(); goNext(); });
  fForm.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.type === 'text') { e.preventDefault(); goNext(); } });
  backBtn.addEventListener('click', () => {
    showStep(Math.max(0, stepIdx - 1));
    steps[stepIdx].querySelector('input:checked, input')?.focus({ preventScroll: true });
  });
  $('[data-finder-restart]', finder).addEventListener('click', () => {
    fForm.reset();
    fdErr.textContent = '';
    renderLive();
    showStep(0);
    steps[0].querySelector('input')?.focus({ preventScroll: true });
  });
  // Email fallback: copy the brief into the contact form
  $('[data-finder-send]', finder).addEventListener('click', () => {
    $('#f-name').value ||= fdName.value.trim();
    $('#f-company').value ||= fdCompany.value.trim();
    const lines = [`מתעניינים ב: ${pickedText('product')}`, `אורזים: ${pickedText('material')}`];
    if (fdQty.value.trim()) lines.push(`כמות משוערת: ${fdQty.value.trim()}`);
    const text = lines.join('\n') + '\n';
    const prev = fNeed.value.trim();
    fNeed.value = prev && !prev.startsWith('מתעניינים ב:') ? `${text}\n${prev}` : text;
    setTimeout(() => $('#f-phone').focus({ preventScroll: true }), 650);
  });
  updateNav();

  }
  /* ---------- Materials: one card open at a time ---------- */
  const mcards = $$('[data-mcard]');
  mcards.forEach((card) => {
    const btn = $('[data-mtoggle]', card);
    btn.addEventListener('click', () => {
      const willOpen = btn.getAttribute('aria-expanded') !== 'true';
      mcards.forEach((c) => {
        const on = c === card && willOpen;
        c.classList.toggle('is-open', on);
        $('[data-mtoggle]', c).setAttribute('aria-expanded', String(on));
        if (on) $('.il-anim', c)?.classList.add('is-drawn');
      });
    });
  });

  /* ---------- Process: scroll-linked line ---------- */
  const stepsList = $('.steps');
  const stepItems = $$('.step', stepsList);
  let ticking = false;
  const updateProcess = () => {
    ticking = false;
    const vh = window.innerHeight;
    const r = stepsList.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return;
    const vertical = mobileMQ.matches;
    const line = vh * .72;
    const p = vertical
      ? Math.min(1, Math.max(0, (line - r.top) / r.height))
      : Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .5)));
    stepsList.style.setProperty('--p', p.toFixed(3));
    stepItems.forEach((s, i) => {
      const lit = vertical ? s.getBoundingClientRect().top < line : p >= i / stepItems.length + .02;
      s.classList.toggle('is-lit', lit);
    });
  };

  /* ---------- Header + action bar on scroll ---------- */
  const actionBar = $('[data-action-bar]');
  const contact = $('#contact');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-compact', y > 40);
    const heroBottom = hero.getBoundingClientRect().bottom;
    const contactTop = contact.getBoundingClientRect().top;
    actionBar.classList.toggle('is-visible', heroBottom < 0 && contactTop > window.innerHeight * .6);
    if (!ticking) { ticking = true; requestAnimationFrame(updateProcess); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- FAQ accordion ---------- */
  $$('[data-accordion] .acc button').forEach((btn) => btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.closest('.acc').classList.toggle('is-open', open);
  }));

  /* ---------- Contact form: validate + send (FormSubmit) ---------- */
  const formStatus = $('[data-form-status]', form);
  const submitBtn = $('[data-submit]', form);
  const fields = { name: $('#f-name'), phone: $('#f-phone'), company: $('#f-company'), qty: $('#f-qty'), need: fNeed };
  let attempted = false;

  const setErr = (key, msg) => {
    const err = $(`[data-err-for="${key}"]`, form);
    if (err) err.textContent = msg || '';
    fields[key].setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const validate = () => {
    const errors = {};
    if (fields.name.value.trim().length < 2) errors.name = 'נא למלא שם.';
    const digits = fields.phone.value.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 12) errors.phone = digits ? 'המספר נראה חסר. נא לבדוק.' : 'נא למלא טלפון.';
    ['name', 'phone'].forEach((k) => setErr(k, errors[k]));
    return errors;
  };
  ['name', 'phone'].forEach((k) => fields[k].addEventListener('input', () => { if (attempted) validate(); }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    attempted = true;
    const errors = validate();
    const first = ['name', 'phone'].find((k) => errors[k]);
    if (first) { formStatus.textContent = ''; fields[first].focus(); return; }
    if (form.elements._honey.value) return;
    const v = (k) => (fields[k] ? fields[k].value.trim() : '');
    const data = { name: v('name'), phone: v('phone'), company: v('company'), qty: v('qty'), message: v('need') };
    submitBtn.disabled = true;
    submitBtn.textContent = 'שולחים...';
    formStatus.textContent = '';
    // Our own SMTP endpoint first; FormSubmit only if SMTP isn't configured yet.
    const viaSmtp = () => fetch('/api/contact', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    const viaFormSubmit = () => fetch('https://formsubmit.co/ajax/bags@pashutyarok.co.il', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `פנייה מהאתר: ${data.name}${data.company ? ` · ${data.company}` : ''}`,
        _template: 'table', _captcha: 'false',
        'שם': data.name, 'טלפון': data.phone, 'חברה': data.company || '-', 'כמות חודשית': data.qty || '-', 'מה אורזים': data.message || '-'
      })
    });
    try {
      let res = await viaSmtp();
      if (res.status === 503 || res.status === 404 || res.status === 405) res = await viaFormSubmit();
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.ok === false || String(out.success) === 'false') throw new Error(res.status);
      $('[data-form-body]', form).hidden = true;
      const thanks = $('[data-form-thanks]', form);
      thanks.hidden = false;
      thanks.focus({ preventScroll: true });
    } catch {
      formStatus.innerHTML = 'משהו השתבש בשליחה. אפשר לכתוב לנו ב<a href="https://wa.me/97286167890" target="_blank" rel="noopener">וואטסאפ</a> או להתקשר <a href="tel:+97286167890"><bdi dir="ltr">08-6167890</bdi></a>.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'שליחה';
    }
  });
})();
