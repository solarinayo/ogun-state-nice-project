'use client';

import '@/styles/ogun-nice-landing.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LandingAssistant } from '@/components/landing/LandingAssistant';
import { dashboardHref, loginThenDashboard } from '@/lib/dashboard-deep-link';
import {
  CHIP_KEYS,
  LANDING_LANGS,
  type LandingLang,
  landingT,
} from '@/lib/landing-i18n';

const COVERFLOW = [
  { src: '/landing/industry/materials-yard.jpg', titleKey: 'cfMatYard', cat: 'm5' },
  { src: '/landing/industry/forklift-warehouse.jpg', titleKey: 'cfForklift', cat: 'e2' },
  { src: '/landing/industry/cassava-processing.jpg', titleKey: 'cfCassava', cat: 'm1' },
  { src: '/landing/industry/welding-workshop.jpg', titleKey: 'cfWelding', cat: 'e6' },
  { src: '/landing/industry/textile-factory.jpg', titleKey: 'cfTextile', cat: 'e3' },
  { src: '/landing/industry/food-processing-team.jpg', titleKey: 'cfFoodTeam', cat: 'm4' },
] as const;

const POPULAR = ['m5', 'm1', 'm2', 'e1', 'e4'] as const;

const NOTES: { n: number; theme: string; t: string; d: string }[] = [
  { n: 1, theme: 't-warm', t: 's1t', d: 's1d' },
  { n: 2, theme: 't-green', t: 's2t', d: 's2d' },
  { n: 3, theme: 't-deep', t: 's3t', d: 's3d' },
  { n: 4, theme: 't-warm', t: 's4t', d: 's4d' },
  { n: 5, theme: 't-green', t: 's5t', d: 's5d' },
];

function fold(v: string) {
  return v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function OgunNiceLanding() {
  const { user } = useAuth();
  const router = useRouter();
  const [lang, setLang] = useState<LandingLang>('en');
  const [navOpen, setNavOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [tab, setTab] = useState<'eq' | 'mat'>('eq');
  const [searchQ, setSearchQ] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [searchNote, setSearchNote] = useState('');
  const [foundChip, setFoundChip] = useState<string | null>(null);
  const [typeLine, setTypeLine] = useState('');
  const [cfActive, setCfActive] = useState(Math.floor(COVERFLOW.length / 2));
  const cfPaused = useRef(false);
  const cfMoved = useRef(false);
  const cfDownX = useRef<number | null>(null);
  const cfBoxRef = useRef<HTMLDivElement>(null);
  const apSectionRef = useRef<HTMLElement>(null);
  const apStageRef = useRef<HTMLDivElement>(null);
  const apSlotRef = useRef<HTMLSpanElement>(null);
  const apWinRef = useRef<HTMLDivElement>(null);
  const apARef = useRef<HTMLSpanElement>(null);
  const apBRef = useRef<HTMLSpanElement>(null);
  const apContentRef = useRef<HTMLDivElement>(null);
  const apHintRef = useRef<HTMLParagraphElement>(null);
  const categoriesRef = useRef<HTMLElement>(null);
  const searchFormRef = useRef<HTMLFormElement>(null);

  const t = useCallback((key: string) => landingT(key, lang), [lang]);

  const allChipKeys = useMemo(() => [...CHIP_KEYS.eq, ...CHIP_KEYS.mat], []);

  useEffect(() => {
    document.documentElement.classList.add('js');
    try {
      const saved = (localStorage.getItem('nice-lang') as LandingLang | null) || 'en';
      if (LANDING_LANGS.includes(saved)) setLang(saved);
    } catch {
      /* noop */
    }
    return () => document.documentElement.classList.remove('js');
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('nice-lang', lang);
    } catch {
      /* noop */
    }
  }, [lang]);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goDashboard = useCallback(
    (view: 'tasks' | 'marketplace', q?: string) => {
      const href = dashboardHref({ view, q });
      if (user) router.push(href);
      else router.push(loginThenDashboard(href));
    },
    [router, user],
  );

  const pickCategory = useCallback(
    (key: string) => {
      setSearchQ(t(key));
      setSuggestOpen(false);
      setSearchNote('');
      setFoundChip(key);
      setTab(key.startsWith('m') ? 'mat' : 'eq');
      categoriesRef.current?.scrollIntoView({ block: 'center' });
    },
    [t],
  );

  const searchHits = useMemo(() => {
    const q = searchQ.trim();
    if (!q) return [];
    return allChipKeys.filter(
      (k) =>
        fold(landingT(k, lang)).includes(fold(q)) ||
        fold(landingT(k, 'en')).includes(fold(q)),
    );
  }, [searchQ, lang, allChipKeys]);

  useEffect(() => {
    if (!searchQ.trim()) {
      setSuggestOpen(false);
      setSearchNote('');
      return;
    }
    setSuggestOpen(searchHits.length > 0);
    setSearchNote(searchHits.length ? '' : t('noMatch'));
  }, [searchQ, searchHits, t]);

  function onSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const q = searchQ.trim();
    const hit = q ? searchHits[0] : undefined;
    if (hit) {
      pickCategory(hit);
      const view = hit.startsWith('m') ? 'marketplace' : 'tasks';
      goDashboard(view, landingT(hit, 'en'));
      return;
    }
    if (q) {
      const view =
        q.toLowerCase().includes('cement') || q.toLowerCase().includes('sand') ? 'marketplace' : 'tasks';
      goDashboard(view, q);
    }
  }

  // Typewriter hero
  useEffect(() => {
    const words = [t('w1'), t('w2'), t('w3')];
    let wi = 0;
    let ci = 0;
    let del = true;
    let timer: ReturnType<typeof setTimeout>;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      const word = words[wi];
      ci += del ? -1 : 1;
      setTypeLine(word.slice(0, ci) || '\u200b');
      let wait = del ? 40 : 80;
      if (del && ci <= 0) {
        del = false;
        wi = (wi + 1) % words.length;
      } else if (!del && ci >= word.length) {
        del = true;
        wait = 1800;
      }
      timer = setTimeout(tick, wait);
    };
    setTypeLine(words[0]);
    ci = words[0].length;
    if (!still) timer = setTimeout(tick, 1800);
    return () => clearTimeout(timer);
  }, [lang, t]);

  useEffect(() => {
    const els = document.querySelectorAll('.ogun-nice-landing .reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Coverflow paint
  const paintCf = useCallback(() => {
    const box = cfBoxRef.current;
    if (!box) return;
    const cards = box.querySelectorAll<HTMLElement>('.cf-card');
    const n = cards.length;
    if (!n) return;
    const step = cards[0].offsetWidth + 20;
    cards.forEach((card, i) => {
      let d = (i - cfActive + n) % n;
      if (d > n / 2) d -= n;
      card.style.transform = `translateX(${d * step}px) translateZ(${-53 * Math.abs(d)}px) rotateY(${-d * 26}deg)`;
      card.style.zIndex = String(10 - Math.abs(d));
      card.style.filter = `brightness(${1 - Math.abs(d) * 0.13})`;
      card.setAttribute('aria-hidden', d !== 0 ? 'true' : 'false');
    });
  }, [cfActive]);

  useEffect(() => {
    paintCf();
    const onResize = () => paintCf();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [paintCf]);

  useEffect(() => {
    const id = setInterval(() => {
      if (cfPaused.current || document.hidden || cfDownX.current !== null) return;
      setCfActive((a) => (a + 1) % COVERFLOW.length);
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const moveCf = (by: number) => setCfActive((a) => (a + by + COVERFLOW.length) % COVERFLOW.length);

  // Aperture scroll
  useEffect(() => {
    const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const update = () => {
      const section = apSectionRef.current;
      const stage = apStageRef.current;
      const slot = apSlotRef.current;
      const win = apWinRef.current;
      const a = apARef.current;
      const b = apBRef.current;
      const content = apContentRef.current;
      const hint = apHintRef.current;
      if (!section || !stage || !slot || !win || !a || !b || !content || !hint) return;
      const range = section.offsetHeight - stage.offsetHeight;
      const p = still ? 1 : clamp((72 - section.getBoundingClientRect().top) / Math.max(1, range));
      const x = clamp(p / 0.6);
      const open = x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2;
      const s = stage.getBoundingClientRect();
      const h = slot.getBoundingClientRect();
      const c = 1 - open;
      win.style.clipPath = `inset(${(h.top - s.top) * c}px ${(s.right - h.right) * c}px ${(s.bottom - h.bottom) * c}px ${(h.left - s.left) * c}px round ${20 * c}px)`;
      const column = getComputedStyle(a.parentElement!).flexDirection === 'column';
      ([[a, -1], [b, 1]] as const).forEach(([el, dir]) => {
        (el.style as CSSProperties & { translate?: string }).translate = column
          ? `0 ${dir * 30 * open}vh`
          : `${dir * 40 * open}vw 0`;
        el.style.opacity = String(clamp(1 - open / 0.7));
      });
      const show = still ? 1 : clamp((p - 0.5) / 0.25);
      content.style.opacity = String(show);
      content.style.translate = `0 ${24 * (1 - show)}px`;
      content.inert = show <= 0.5;
      hint.style.opacity = String(clamp(1 - open / 0.7));
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Close suggest on outside click
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (searchFormRef.current && !searchFormRef.current.contains(e.target as Node)) {
        setSuggestOpen(false);
      }
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  const PIN =
    'M16 3a1 1 0 0 1 .1 2H16v4.8l1.9 3.7.1.5v2a1 1 0 0 1-1 1h-4v4a1 1 0 0 1-2 0v-4H7a1 1 0 0 1-1-1v-2l.1-.4L8 9.8V5a1 1 0 0 1 .1-2H16z';

  return (
    <div className="ogun-nice-landing" style={{ fontFamily: 'var(--font-plus-jakarta), "Plus Jakarta Sans", system-ui, sans-serif' }}>
      <header className={`nav${navScrolled ? ' scrolled' : ''}`} id="top">
        <div className="wrap nav-in">
          <Link href="/" className="logo">
            <b>O</b> OGUN NICE
          </Link>
          <div className="nav-right">
            <button
              type="button"
              className="burger"
              aria-expanded={navOpen}
              aria-label={t('menu')}
              onClick={() => setNavOpen((o) => !o)}
            >
              <i />
              <i />
              <i />
            </button>
            <nav className={navOpen ? 'open' : ''} id="menu">
              <a href="#how" onClick={() => setNavOpen(false)}>
                {t('navHow')}
              </a>
              <a href="#categories" onClick={() => setNavOpen(false)}>
                {t('navCat')}
              </a>
              <div className="nav-cta">
                <Link href="/login" className="btn ghost">
                  {t('signIn')}
                </Link>
                <Link href="/register" className="btn">
                  {t('register')}
                </Link>
              </div>
            </nav>
            <label className="sr" htmlFor="lang">
              {t('language')}
            </label>
            <select id="lang" value={lang} onChange={(e) => setLang(e.target.value as LandingLang)} aria-label={t('language')}>
              {LANDING_LANGS.map((l) => (
                <option key={l} value={l}>
                  {l.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-head wrap">
            <p className="sr" id="hero-title">
              {t('heroLabel')}
            </p>
            <h1 aria-hidden="true">
              <span className="type">{typeLine}</span>
              <br />
              <span>{t('state')}</span>
            </h1>
            <form className="search" ref={searchFormRef} onSubmit={onSearchSubmit} role="search">
              <label className="sr" htmlFor="hero-search">
                {t('searchPh')}
              </label>
              <input
                id="hero-search"
                type="search"
                autoComplete="off"
                placeholder={t('searchPh')}
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setSuggestOpen(false)}
              />
              <button type="submit" aria-label={t('searchBtn')}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                  <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
              <ul className="suggest" hidden={!suggestOpen}>
                {searchHits.map((key) => (
                  <li key={key}>
                    <button type="button" onClick={() => pickCategory(key)}>
                      {t(key)}
                    </button>
                  </li>
                ))}
              </ul>
            </form>
            <p className="popular">
              {t('popular')}{' '}
              {POPULAR.map((p) => (
                <button key={p} type="button" data-cat={p} onClick={() => pickCategory(p)}>
                  {t(p)}
                </button>
              ))}
            </p>
            <p className="search-note" role="status">
              {searchNote}
            </p>
          </div>

          <div
            className="cf"
            ref={cfBoxRef}
            role="region"
            aria-label={t('carouselHead')}
            tabIndex={0}
            onPointerEnter={() => {
              cfPaused.current = true;
            }}
            onPointerLeave={() => {
              cfPaused.current = false;
            }}
            onFocus={() => {
              cfPaused.current = true;
            }}
            onBlur={() => {
              cfPaused.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') moveCf(-1);
              if (e.key === 'ArrowRight') moveCf(1);
            }}
            onPointerDown={(e) => {
              cfDownX.current = e.clientX;
              cfMoved.current = false;
            }}
            onPointerUp={(e) => {
              if (cfDownX.current === null) return;
              const dx = e.clientX - cfDownX.current;
              cfDownX.current = null;
              if (Math.abs(dx) > 40) {
                cfMoved.current = true;
                moveCf(dx < 0 ? 1 : -1);
              }
            }}
          >
            <button type="button" className="cf-btn prev" aria-label={t('prev')} onClick={() => moveCf(-1)}>
              ‹
            </button>
            <div className="cf-track">
              {COVERFLOW.map((c, i) => (
                <article
                  key={c.src}
                  className="cf-card"
                  onClick={() => {
                    if (cfMoved.current) return;
                    setCfActive(i);
                    const view = c.cat.startsWith('m') ? 'marketplace' : 'tasks';
                    goDashboard(view, landingT(c.cat, 'en'));
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="cf-photo" src={c.src} alt={t(c.titleKey)} width={330} height={429} />
                  <div className="cf-meta">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.src} alt="" width={44} height={44} />
                    <div>
                      <h3>{t(c.titleKey)}</h3>
                      <span>{t(c.cat)}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <button type="button" className="cf-btn next" aria-label={t('next')} onClick={() => moveCf(1)}>
              ›
            </button>
          </div>
        </section>

        <section className="ap" ref={apSectionRef} aria-labelledby="made-title">
          <div className="ap-stage" ref={apStageRef}>
            <h2 className="ap-title" id="made-title">
              <span className="ap-a" ref={apARef}>
                {t('made')}
              </span>
              <span className="ap-slot" ref={apSlotRef} aria-hidden="true" />
              <span className="ap-b" ref={apBRef}>
                Ogun
              </span>
            </h2>
            <div className="ap-window" ref={apWinRef}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ap-bg" src="/landing/industry/materials-yard.jpg" alt="" />
              <div className="ap-shade" />
              <div className="ap-rings" aria-hidden>
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="ap-content" ref={apContentRef}>
                <p className="ap-big">{t('madeBig')}</p>
                <p>{t('apText')}</p>
                <div className="actions">
                  <Link href="/register" className="btn warm">
                    {t('apBtn')}
                  </Link>
                </div>
              </div>
            </div>
            <p className="ap-hint" ref={apHintRef}>
              {t('scroll')}
            </p>
          </div>
        </section>

        <section className="hiw" id="how">
          <div className="wrap">
            <h2 className="center reveal">{t('how')}</h2>
            <div className="hiw-board">
              <svg viewBox="0 0 1000 1130" preserveAspectRatio="none" aria-hidden>
                <path d="M290 150C500 150 550 270 710 270C850 270 500 350 290 450C290 600 550 720 750 720C950 720 500 800 290 850" />
              </svg>
              <ol>
                {NOTES.map((note) => (
                  <li key={note.n} className={`note n${note.n} ${note.theme} reveal`}>
                    <div className="paper">
                      <svg className="pin" viewBox="0 0 24 24" aria-hidden>
                        <path fill="currentColor" d={PIN} />
                      </svg>
                      <div className="note-in">
                        <b>{String(note.n).padStart(2, '0')}</b>
                        <h3>{t(note.t)}</h3>
                        <p>{t(note.d)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="master center" id="categories" ref={categoriesRef}>
          <div className="wrap reveal">
            <h2>{t('catHead')}</h2>
            <div className="folder">
              <div className="tabs" role="tablist">
                <button
                  type="button"
                  id="t-eq"
                  role="tab"
                  aria-controls="p-eq"
                  aria-selected={tab === 'eq'}
                  tabIndex={tab === 'eq' ? 0 : -1}
                  onClick={() => setTab('eq')}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                      setTab('mat');
                      document.getElementById('t-mat')?.focus();
                    }
                  }}
                >
                  {t('tabEq')}
                </button>
                <button
                  type="button"
                  id="t-mat"
                  role="tab"
                  aria-controls="p-mat"
                  aria-selected={tab === 'mat'}
                  tabIndex={tab === 'mat' ? 0 : -1}
                  onClick={() => setTab('mat')}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                      setTab('eq');
                      document.getElementById('t-eq')?.focus();
                    }
                  }}
                >
                  {t('tabMat')}
                </button>
              </div>
              <ul className="chips" id="p-eq" role="tabpanel" aria-labelledby="t-eq" hidden={tab !== 'eq'}>
                {CHIP_KEYS.eq.map((key) => (
                  <Chip
                    key={key}
                    catKey={key}
                    label={t(key)}
                    found={foundChip === key}
                    onPick={() => {
                      pickCategory(key);
                      goDashboard('tasks', landingT(key, 'en'));
                    }}
                  />
                ))}
              </ul>
              <ul className="chips" id="p-mat" role="tabpanel" aria-labelledby="t-mat" hidden={tab !== 'mat'}>
                {CHIP_KEYS.mat.map((key) => (
                  <Chip
                    key={key}
                    catKey={key}
                    label={t(key)}
                    found={foundChip === key}
                    onPick={() => {
                      pickCategory(key);
                      goDashboard('marketplace', landingT(key, 'en'));
                    }}
                  />
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="wrap center" style={{ paddingBottom: 96 }}>
          <h2 className="reveal">{t('aiHead')}</h2>
          <LandingAssistant />
        </section>
      </main>

      <footer>
        <div className="wrap foot">
          <div>
            <Link href="/#top" className="logo">
              <b>O</b> OGUN NICE
            </Link>
            <p>{t('legal')}</p>
          </div>
          <div>
            <h4>{t('contact')}</h4>
            <a href="mailto:hello@example.com">hello@example.com</a>
            <a href="tel:+2340000000000">+234 000 000 0000</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Chip({
  catKey,
  label,
  found,
  onPick,
}: {
  catKey: string;
  label: string;
  found: boolean;
  onPick: () => void;
}) {
  return (
    <li
      data-cat={catKey}
      className={found ? 'found' : undefined}
      role="button"
      tabIndex={0}
      onClick={onPick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPick();
        }
      }}
    >
      {label}
    </li>
  );
}