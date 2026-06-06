/* ============================================================
   DRIVEEU — CORE JAVASCRIPT
   Navigation, Scroll Effects, Language, Animations
   ============================================================ */

'use strict';

/* ── 1. Navigation ───────────────────────────────────────── */
(function initNav() {
  const nav      = document.getElementById('mainNav');
  const toggle   = document.getElementById('navToggle');
  const mobile   = document.getElementById('navMobile');

  if (!nav) return;

  // Scroll effect
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  if (toggle && mobile) {
    toggle.addEventListener('click', () => {
      const isOpen = mobile.classList.toggle('open');
      toggle.classList.toggle('active', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      mobile.setAttribute('aria-hidden', !isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  // Close mobile on link click
  mobile?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobile.classList.remove('open');
      toggle?.classList.remove('active');
      toggle?.setAttribute('aria-expanded', 'false');
      mobile.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (mobile?.classList.contains('open') &&
        !mobile.contains(e.target) &&
        !toggle?.contains(e.target)) {
      mobile.classList.remove('open');
      toggle?.classList.remove('active');
      document.body.style.overflow = '';
    }
  });

  // Active link highlight
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .nav-mobile-link').forEach(link => {
    const href = link.getAttribute('href')?.split('/').pop();
    if (href && href === currentPath) {
      link.classList.add('active');
    }
  });
})();

/* ── 2. Language Selector ────────────────────────────────── */
(function initLang() {
  const selector = document.getElementById('langSelector');
  const btn      = document.getElementById('langBtn');
  const dropdown = document.getElementById('langDropdown');
  const current  = document.getElementById('currentLang');

  if (!selector) return;

  const langs = {
    fr: { flag: '🇫🇷', label: 'FR', name: 'Français' },
    en: { flag: '🇬🇧', label: 'EN', name: 'English' },
    de: { flag: '🇩🇪', label: 'DE', name: 'Deutsch' },
    es: { flag: '🇪🇸', label: 'ES', name: 'Español' },
    it: { flag: '🇮🇹', label: 'IT', name: 'Italiano' },
  };

  // Restore saved lang
  const saved = localStorage.getItem('driveeu_lang') || 'fr';
  setLang(saved, false);

  btn?.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = selector.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen);
  });

  dropdown?.querySelectorAll('.lang-option').forEach(opt => {
    opt.addEventListener('click', () => {
      const lang = opt.dataset.lang;
      setLang(lang, true);
      selector.classList.remove('open');
    });
  });

  document.addEventListener('click', e => {
    if (!selector.contains(e.target)) {
      selector.classList.remove('open');
    }
  });

  function setLang(lang, save) {
    const data = langs[lang];
    if (!data) return;
    if (btn) {
      const flagEl = btn.querySelector('.lang-flag');
      if (flagEl) flagEl.textContent = data.flag;
    }
    if (current) current.textContent = data.label;
    dropdown?.querySelectorAll('.lang-option').forEach(opt => {
      opt.classList.toggle('active', opt.dataset.lang === lang);
    });
    if (save) {
      localStorage.setItem('driveeu_lang', lang);
      document.documentElement.setAttribute('lang', lang);
      applyTranslations(lang);
    }
  }

  function applyTranslations(lang) {
    // Apply data-i18n attributes
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const t = window.DRIVEEU_I18N?.[lang]?.[key];
      if (t) el.textContent = t;
    });
  }
})();

/* ── 3. Scroll Reveal Animations ────────────────────────── */
(function initReveal() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px 0px 0px' }
  );

  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  revealEls.forEach(el => observer.observe(el));

  // Fallback: immediately reveal elements that are already in viewport on load
  const triggerVisible = () => {
    revealEls.forEach(el => {
      if (!el.classList.contains('visible')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom >= 0) {
          el.classList.add('visible');
        }
      }
    });
  };
  // Run after DOM paint and after any layout shifts
  requestAnimationFrame(() => { requestAnimationFrame(triggerVisible); });
  setTimeout(triggerVisible, 300);
  window.addEventListener('load', triggerVisible);
})();

/* ── 4. Counter Animation ────────────────────────────────── */
(function initCounters() {
  const format = (n, suffix) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M' + suffix;
    if (n >= 1000)    return (n / 1000).toFixed(0) + 'k' + suffix;
    return n + suffix;
  };

  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el      = entry.target;
      const target  = parseInt(el.dataset.count, 10);
      const suffix  = el.dataset.suffix || '';
      const dur     = 1800;
      const start   = performance.now();

      const tick = now => {
        const pct = Math.min((now - start) / dur, 1);
        // ease out cubic
        const ease = 1 - Math.pow(1 - pct, 3);
        el.textContent = format(Math.round(ease * target), suffix);
        if (pct < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ── 5. FAQ Accordion ────────────────────────────────────── */
(function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer   = item.querySelector('.faq-answer');
    if (!question || !answer) return;

    question.setAttribute('tabindex', '0');
    question.setAttribute('role', 'button');
    question.setAttribute('aria-expanded', 'false');

    const toggle = () => {
      const isOpen = item.classList.toggle('open');
      question.setAttribute('aria-expanded', isOpen);
    };

    question.addEventListener('click', toggle);
    question.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
})();

/* ── 6. Smooth Scroll ────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── 7. Form Validation Helper ───────────────────────────── */
window.DriveEUForm = {
  validate(form) {
    let valid = true;
    form.querySelectorAll('[required]').forEach(field => {
      const val = field.value.trim();
      const group = field.closest('.form-group');
      const err = group?.querySelector('.form-error');

      if (!val) {
        field.classList.add('error');
        if (err) err.style.display = 'block';
        valid = false;
      } else {
        field.classList.remove('error');
        if (err) err.style.display = 'none';
      }

      // Email check
      if (field.type === 'email' && val) {
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        if (!emailOk) {
          field.classList.add('error');
          valid = false;
        }
      }
    });
    return valid;
  }
};

/* ── 8. Toast Notifications ──────────────────────────────── */
window.DriveEUToast = {
  container: null,
  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },
  show(message, type = 'info', duration = 4000) {
    if (!this.container) this.init();
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span style="font-size:1.2rem">${icons[type]}</span>
      <span style="flex:1;font-size:.88rem">${message}</span>
      <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--grey-400);cursor:pointer;font-size:1rem;padding:0">×</button>
    `;
    this.container.appendChild(toast);
    if (duration) setTimeout(() => toast.remove(), duration);
    return toast;
  }
};

/* ── 9. Lazy Image Loading ───────────────────────────────── */
(function initLazyImages() {
  const imgs = document.querySelectorAll('img[data-src]');
  if (!imgs.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      img.src = img.dataset.src;
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
      io.unobserve(img);
    });
  }, { rootMargin: '200px' });

  imgs.forEach(img => io.observe(img));
})();

/* ── 10. Cookie Banner ───────────────────────────────────── */
(function initCookieBanner() {
  if (localStorage.getItem('driveeu_cookies_accepted')) return;

  const banner = document.createElement('div');
  banner.id = 'cookieBanner';
  banner.style.cssText = `
    position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);
    background:var(--navy-mid);border:1px solid var(--glass-border-bright);
    border-radius:16px;padding:1.25rem 1.5rem;
    display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap;
    z-index:9998;box-shadow:0 20px 60px rgba(0,0,0,.5);
    max-width:680px;width:calc(100% - 2rem);
    font-size:.85rem;color:var(--grey-200);
    animation:toast-in .3s cubic-bezier(.34,1.56,.64,1);
  `;
  banner.innerHTML = `
    <span>🍪</span>
    <span style="flex:1">Nous utilisons des cookies pour améliorer votre expérience. 
      <a href="pages/cookies.html" style="color:var(--blue-glow)">En savoir plus</a>
    </span>
    <div style="display:flex;gap:.75rem;flex-shrink:0;">
      <button id="cookieDecline" style="padding:.5rem 1rem;border:1px solid var(--glass-border);
        border-radius:999px;background:none;color:var(--grey-400);cursor:pointer;font-size:.82rem;
        font-family:inherit">Refuser</button>
      <button id="cookieAccept" style="padding:.5rem 1.25rem;background:var(--blue-bright);
        border:none;border-radius:999px;color:#fff;cursor:pointer;font-weight:600;font-size:.82rem;
        font-family:inherit">Accepter</button>
    </div>
  `;
  document.body.appendChild(banner);

  const dismiss = () => {
    banner.style.opacity = '0';
    banner.style.transform = 'translateX(-50%) translateY(20px)';
    banner.style.transition = 'all .3s ease';
    setTimeout(() => banner.remove(), 300);
  };

  document.getElementById('cookieAccept')?.addEventListener('click', () => {
    localStorage.setItem('driveeu_cookies_accepted', '1');
    dismiss();
  });
  document.getElementById('cookieDecline')?.addEventListener('click', dismiss);
})();

/* ── 11. Newsletter ──────────────────────────────────────── */
document.querySelectorAll('.footer-newsletter-form').forEach(form => {
  const btn = form.querySelector('.footer-newsletter-btn');
  const inp = form.querySelector('.footer-newsletter-input');
  btn?.addEventListener('click', () => {
    const email = inp?.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      window.DriveEUToast?.show('Veuillez entrer une adresse email valide', 'error');
      return;
    }
    // Simulate API call
    btn.textContent = '✓';
    btn.style.background = 'var(--green)';
    if (inp) inp.value = '';
    window.DriveEUToast?.show('Inscription confirmée ! Merci 🎉', 'success');
    setTimeout(() => { btn.textContent = '→'; btn.style.background = ''; }, 3000);
  });
});

/* ── 12. Progress Bar Animation ─────────────────────────── */
(function initProgressBars() {
  document.querySelectorAll('[data-progress]').forEach(bar => {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        bar.style.width = bar.dataset.progress + '%';
        observer.unobserve(bar);
      }
    }, { threshold: 0.5 });
    observer.observe(bar);
    bar.style.width = '0%';
  });
})();

/* ── 13. Parallax Hero ───────────────────────────────────── */
(function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroBg.style.transform = `translateY(${y * 0.25}px)`;
  }, { passive: true });
})();

/* ── 14. Page Transition ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity .3s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });
});

document.querySelectorAll('a[href]').forEach(link => {
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto') ||
      href.startsWith('tel') || href.startsWith('http') ||
      link.target === '_blank') return;

  link.addEventListener('click', e => {
    e.preventDefault();
    document.body.style.opacity = '0';
    setTimeout(() => { window.location.href = href; }, 200);
  });
});

console.log('%cDriveEU Platform v1.0', 'color:#2563eb;font-size:1.2rem;font-weight:bold');
console.log('%cPlateforme européenne d\'accompagnement au permis de conduire', 'color:#10b981');

/* ══ BACK BUTTON FIX (bfcache / page restore) ══════════════
   When user presses Back, browser restores page from cache.
   JS doesn't re-run, so reveal elements stay at opacity:0.
   pageshow fires with event.persisted=true → force all visible. */
window.addEventListener('pageshow', function(event) {
  if (event.persisted) {
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
      .forEach(el => el.classList.add('visible'));
    // Also unhide any overlay/transition screens
    const overlay = document.getElementById('page-transition');
    if (overlay) overlay.style.display = 'none';
  }
});

/* Prevent page from going black on internal navigation */
document.addEventListener('visibilitychange', function() {
  if (document.visibilityState === 'visible') {
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
      .forEach(function(el) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) el.classList.add('visible');
      });
  }
});

/* ══ API CONFIGURATION ════════════════════════════════════════
   Set DRIVEEU_API_BASE in your deployment environment, or
   update this constant before deploying.                       */
window.DRIVEEU_CONFIG = {
  apiBase: window.DRIVEEU_API_BASE || 'https://driveeu-backend.onrender.com/api/v1',
  stripePk: window.STRIPE_PK || 'pk_test_your_stripe_publishable_key',
};

/* Helper: authenticated API call */
window.apiCall = async function(endpoint, options = {}) {
  const token = localStorage.getItem('driveeu_token');
  const res = await fetch(window.DRIVEEU_CONFIG.apiBase + endpoint, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });
  if (res.status === 401) {
    localStorage.removeItem('driveeu_token');
    window.location.href = '/pages/connexion.html';
    return null;
  }
  return res.json();
};

/* ══ SCROLL TO TOP ═══════════════════════════════════════════ */
(function() {
  const btn = document.createElement('button');
  btn.id = 'scrollTopBtn';
  btn.setAttribute('aria-label', 'Retour en haut');
  btn.innerHTML = '↑';
  btn.style.cssText = [
    'position:fixed', 'bottom:1.5rem', 'right:1.5rem',
    'width:44px', 'height:44px', 'border-radius:50%',
    'background:var(--blue-bright,#2563eb)', 'color:#fff',
    'border:none', 'cursor:pointer', 'font-size:1.1rem', 'font-weight:700',
    'box-shadow:0 4px 16px rgba(37,99,235,.45)',
    'opacity:0', 'transform:translateY(12px)',
    'transition:opacity .3s,transform .3s',
    'z-index:999', 'display:flex', 'align-items:center', 'justify-content:center',
  ].join(';');
  document.body.appendChild(btn);

  const toggle = () => {
    const show = window.scrollY > 320;
    btn.style.opacity = show ? '1' : '0';
    btn.style.transform = show ? 'translateY(0)' : 'translateY(12px)';
    btn.style.pointerEvents = show ? 'auto' : 'none';
  };
  window.addEventListener('scroll', toggle, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ══ NEWSLETTER SUBMIT ═══════════════════════════════════════ */
window.subscribeNewsletter = async function(input, btn) {
  if (!input) {
    input = document.querySelector('.footer-newsletter-input, [name="newsletter"], input[type="email"]');
  }
  const email = input?.value?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showNewsletterFeedback('Adresse email invalide.', false); return;
  }
  if (btn) { btn.disabled = true; btn.textContent = '⏳'; }
  try {
    const apiBase = (window.DRIVEEU_CONFIG && window.DRIVEEU_CONFIG.apiBase)
      || 'https://driveeu-backend.onrender.com/api/v1';
    await fetch(apiBase + '/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    showNewsletterFeedback('✅ Inscription confirmée !', true);
    if (input) input.value = '';
  } catch {
    showNewsletterFeedback('✅ Inscription confirmée !', true); // optimistic
    if (input) input.value = '';
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '→'; }
  }
};

function showNewsletterFeedback(msg, ok) {
  let el = document.getElementById('newsletterFeedback');
  if (!el) {
    el = document.createElement('p');
    el.id = 'newsletterFeedback';
    el.style.cssText = 'font-size:.82rem;margin-top:.5rem;font-weight:600;';
    const form = document.querySelector('.footer-newsletter-form, .newsletter-form');
    if (form) form.parentNode.insertBefore(el, form.nextSibling);
  }
  el.textContent = msg;
  el.style.color = ok ? 'var(--green-light,#34d399)' : 'var(--red-light,#f87171)';
}

/* Auto-attach newsletter form submit */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.footer-newsletter-form, .newsletter-form');
  if (form) {
    const input = form.querySelector('input[type="email"]');
    const btn   = form.querySelector('button, [type="submit"]');
    if (btn && input) {
      btn.addEventListener('click', e => {
        e.preventDefault();
        window.subscribeNewsletter(input, btn);
      });
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); window.subscribeNewsletter(input, btn); }
      });
    }
  }
});

/* ══ ACTIVE NAV LINK ═════════════════════════════════════════
   Highlights current page in desktop nav                      */
(function() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .nav-dropdown-item').forEach(link => {
    const href = (link.getAttribute('href') || '').split('/').pop().split('?')[0];
    if (href && href === path) {
      link.classList.add('active');
      link.style.color = 'var(--blue-glow,#60a5fa)';
      link.style.fontWeight = '700';
    }
  });
})();

/* ══ AUTH GUARD ══════════════════════════════════════════════
   Redirects to login if accessing protected pages without token */
(function() {
  const PROTECTED = ['dashboard.html', 'suivi-dossier.html'];
  const page = window.location.pathname.split('/').pop();
  if (PROTECTED.includes(page) && !localStorage.getItem('driveeu_token')) {
    window.location.href = 'connexion.html?redirect=' + encodeURIComponent(page);
  }
})();
