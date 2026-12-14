(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = x => Math.min(1, Math.max(0, x));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Language switcher
  const { langs, text } = window.I18N;
  let lang = 'en';
  const t = (key, l = lang) => text[key][langs.indexOf(l)];
  const applyLang = next => {
    lang = langs.includes(next) ? next : 'en';
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
    $$('[data-i18n-ph]').forEach(el => el.placeholder = t(el.dataset.i18nPh));
    $$('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    const langEl = $('#lang');
    if (langEl) langEl.value = lang;
    $$('.lang-switch [data-lang]').forEach(btn => {
      const on = btn.dataset.lang === lang;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try {
      localStorage.setItem('nice-lang', lang);
      localStorage.setItem('nice_locale', lang);
    } catch (e) {}
    dispatchEvent(new Event('langchange'));
    dispatchEvent(new Event('resize'));
  };
  $('#lang')?.addEventListener('change', e => applyLang(e.target.value));
  document.addEventListener('click', e => {
    const btn = e.target.closest('.lang-switch [data-lang]');
    if (btn) applyLang(btn.dataset.lang);
  });

  // Header border and mobile drawer
  const nav = $('.nav'), menu = $('#menu'), burger = $('.burger'), backdrop = $('#nav-backdrop');
  addEventListener('scroll', () => nav?.classList.toggle('scrolled', scrollY > 8), { passive: true });
  const setMenu = open => {
    if (!menu || !burger) return;
    const on = Boolean(open);
    menu.classList.toggle('open', on);
    menu.setAttribute('aria-hidden', on ? 'false' : 'true');
    burger.setAttribute('aria-expanded', String(on));
    nav?.classList.toggle('nav-open', on);
    document.documentElement.classList.toggle('nav-menu-open', on);
    if (backdrop) {
      backdrop.hidden = !on;
      backdrop.classList.toggle('show', on);
    }
    if (on) menu.querySelector('.nav-close')?.focus();
    else burger.focus();
  };
  burger?.addEventListener('click', () => setMenu(!menu?.classList.contains('open')));
  backdrop?.addEventListener('click', () => setMenu(false));
  $$('[data-nav-close]').forEach(btn => btn.addEventListener('click', () => setMenu(false)));
  menu?.addEventListener('click', e => {
    if (e.target.closest('.nav-drawer-link') || e.target.closest('.nav-drawer-auth a')) setMenu(false);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu?.classList.contains('open')) setMenu(false);
  });

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    $$('.reveal').forEach(el => io.observe(el));
  }

  // Category tabs (click or arrow keys)
  const tabs = $$('[role=tab]');
  const select = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + 1) % tabs.length];
      select(next); next.focus();
    });
  });

  // Hero headline typing
  (() => {
    const el = $('.type');
    let w = 0, len = 0, erase = true, timer;
    const word = () => t('w' + (w + 1));
    const tick = () => {
      len += erase ? -1 : 1;
      el.textContent = word().slice(0, len) || '\u200b';
      let wait = erase ? 40 : 80;
      if (erase && len <= 0) { erase = false; w = (w + 1) % 3; }
      else if (!erase && len >= word().length) { erase = true; wait = 1800; }
      timer = setTimeout(tick, wait);
    };
    addEventListener('langchange', () => {
      clearTimeout(timer);
      el.textContent = word(); len = word().length; erase = true;
      if (!still) timer = setTimeout(tick, 1800);
    });
  })();

  // Hero search: matches category names in the chosen language or in English
  (() => {
    const form = $('.search'), input = $('input', form), list = $('.suggest'), note = $('.search-note');
    const keys = $$('.chips li').map(li => li.dataset.cat);
    const fold = v => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const find = q => keys.filter(k => fold(t(k)).includes(fold(q)) || fold(t(k, 'en')).includes(fold(q)));
    const go = key => {
      input.value = t(key); list.hidden = true; note.textContent = '';
      select($(key[0] === 'm' ? '#t-mat' : '#t-eq'));
      $$('.chips li').forEach(li => li.classList.toggle('found', li.dataset.cat === key));
      if (window.NICE_MARKETPLACE) {
        window.NICE_MARKETPLACE.goCategory(key, t(key, 'en'));
        return;
      }
      $('#categories').scrollIntoView({ block: 'center' });
    };
    const show = () => {
      const q = input.value.trim(), hits = q ? find(q) : [];
      list.replaceChildren(...hits.map(key => {
        const li = document.createElement('li'), btn = document.createElement('button');
        btn.type = 'button'; btn.textContent = t(key); btn.addEventListener('click', () => go(key));
        li.append(btn); return li;
      }));
      list.hidden = !hits.length;
      note.textContent = q && !hits.length ? t('noMatch') : '';
    };
    input.addEventListener('input', show);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = input.value.trim();
      const hit = q && find(q)[0];
      if (hit) { go(hit); return; }
      if (q && window.NICE_MARKETPLACE) {
        list.hidden = true;
        window.NICE_MARKETPLACE.goSearchQuery(q);
        return;
      }
      show();
    });
    $$('.popular-chips button').forEach(b => b.addEventListener('click', () => go(b.dataset.cat)));
    addEventListener('click', e => { if (!form.contains(e.target)) list.hidden = true; });
    form.addEventListener('keydown', e => e.key === 'Escape' && (list.hidden = true));
    addEventListener('langchange', () => { input.value = ''; list.hidden = true; note.textContent = ''; });
  })();

  // Coverflow slider
  (() => {
    const box = $('.cf'), cards = $$('.cf-card'), n = cards.length;
    let active = 2, last = [], downX = null, moved = false, paused = false;
    const paint = () => {
      const step = cards[0].offsetWidth + 20;
      cards.forEach((card, i) => {
        let d = (i - active + n) % n;
        if (d > n / 2) d -= n;
        const jump = last[i] !== undefined && Math.abs(d - last[i]) > 1;
        card.style.transition = jump ? 'none' : '';
        card.style.transform = `translateX(${d * step}px) translateZ(${-53 * Math.abs(d)}px) rotateY(${-d * 26}deg)`;
        card.style.zIndex = 10 - Math.abs(d);
        card.style.filter = `brightness(${1 - Math.abs(d) * .13})`;
        card.setAttribute('aria-hidden', d !== 0);
        last[i] = d;
      });
    };
    const move = by => { active = (active + by + n) % n; paint(); };
    $('.prev').addEventListener('click', () => move(-1));
    $('.next').addEventListener('click', () => move(1));
    box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); });
    box.addEventListener('pointerdown', e => { downX = e.clientX; moved = false; });
    addEventListener('pointerup', e => {
      if (downX === null) return;
      const dx = e.clientX - downX; downX = null;
      if (Math.abs(dx) > 40) { moved = true; move(dx < 0 ? 1 : -1); }
    });
    addEventListener('pointercancel', () => { downX = null; });
    cards.forEach((card, i) => card.addEventListener('click', () => { if (!moved) { active = i; paint(); } }));
    box.addEventListener('pointerenter', () => { paused = true; });
    box.addEventListener('pointerleave', () => { paused = false; });
    box.addEventListener('focusin', () => { paused = true; });
    box.addEventListener('focusout', () => { paused = false; });
    if (!still) setInterval(() => { if (!paused && !document.hidden && downX === null) move(1); }, 3500);
    addEventListener('resize', paint);
    paint();
  })();

  // Scroll-to-open window: a vanilla JS version of the supplied ApertureScroll
  (() => {
    const section = $('.ap'), stage = $('.ap-stage'), slot = $('.ap-slot'), win = $('.ap-window');
    const a = $('.ap-a'), b = $('.ap-b'), content = $('.ap-content'), hint = $('.ap-hint');
    const update = () => {
      const range = section.offsetHeight - stage.offsetHeight;
      const p = still ? 1 : clamp((72 - section.getBoundingClientRect().top) / Math.max(1, range));
      const x = clamp(p / .6);
      const open = x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2;
      const s = stage.getBoundingClientRect(), h = slot.getBoundingClientRect(), c = 1 - open;
      win.style.clipPath = `inset(${(h.top - s.top) * c}px ${(s.right - h.right) * c}px ${(s.bottom - h.bottom) * c}px ${(h.left - s.left) * c}px round ${20 * c}px)`;
      const column = getComputedStyle(a.parentElement).flexDirection === 'column';
      [[a, -1], [b, 1]].forEach(([el, dir]) => {
        el.style.translate = column ? `0 ${dir * 30 * open}vh` : `${dir * 40 * open}vw 0`;
        el.style.opacity = clamp(1 - open / .7);
      });
      const show = still ? 1 : clamp((p - .5) / .25);
      content.style.opacity = show;
      content.style.translate = `0 ${24 * (1 - show)}px`;
      content.inert = show <= .5;
      hint.style.opacity = clamp(1 - open / .7);
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  })();

  let saved = new URLSearchParams(location.search).get('lang');
  try {
    saved = saved || localStorage.getItem('nice_locale') || localStorage.getItem('nice-lang');
  } catch (e) {}
  applyLang(saved || 'en');
})();
