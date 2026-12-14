(() => {
  const cfg = window.__NICE_CONFIG__ || { apiUrl: 'http://localhost:4000/api', tokenKey: 'nice_token' };

  const fold = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  function dashboardDest({ view, q }) {
    const p = new URLSearchParams();
    p.set('view', view);
    if (q) p.set('q', q);
    return `/dashboard?${p.toString()}`;
  }

  function loginDest(next) {
    return `/login/customer?next=${encodeURIComponent(next)}`;
  }

  function registerDest(next) {
    return `/register?next=${encodeURIComponent(next)}`;
  }

  function viewForCat(key) {
    return key && key[0] === 'm' ? 'marketplace' : 'tasks';
  }

  function viewForQuery(q) {
    const hay = fold(q);
    const material =
      /\b(cement|sand|granite|rod|block|timber|cassava|grain|polymer|chemical|m\d)\b/.test(hay) ||
      hay.includes('material');
    return material ? 'marketplace' : 'tasks';
  }

  function hasToken() {
    try {
      return !!localStorage.getItem(cfg.tokenKey);
    } catch {
      return false;
    }
  }

  async function isSignedIn() {
    if (!hasToken()) return false;
    try {
      const res = await fetch(`${cfg.apiUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${localStorage.getItem(cfg.tokenKey)}` },
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function goMarketplace({ view, q }) {
    const dest = dashboardDest({ view, q });
    if (await isSignedIn()) {
      location.href = dest;
      return;
    }
    location.href = loginDest(dest);
  }

  window.NICE_MARKETPLACE = {
    goCategory(key, labelEn) {
      const q = labelEn || key || '';
      goMarketplace({ view: viewForCat(key), q });
    },
    goSearchQuery(q) {
      const text = (q || '').trim();
      if (!text) return;
      goMarketplace({ view: viewForQuery(text), q: text });
    },
    loginDest,
    registerDest,
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.chips li[data-cat]').forEach((li) => {
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.style.cursor = 'pointer';
      const fire = () => {
        const key = li.dataset.cat;
        const label =
          (window.I18N && window.I18N.text && window.I18N.text[key] && window.I18N.text[key][0]) || key;
        window.NICE_MARKETPLACE.goCategory(key, label);
      };
      li.addEventListener('click', fire);
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fire();
        }
      });
    });
  });
})();