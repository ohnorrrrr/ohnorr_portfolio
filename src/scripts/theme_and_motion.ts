const THEME_STORAGE_KEY = 'ohnorr_theme';

type ThemeMode = 'paper' | 'gargantua';

let pageAbortController: AbortController | null = null;
let revealObserver: IntersectionObserver | null = null;
let switchCleanupTimer: number | undefined;

function getCurrentTheme(): ThemeMode {
  return document.documentElement.dataset.theme === 'gargantua' ? 'gargantua' : 'paper';
}

function syncThemeControls(theme: ThemeMode) {
  const isDark = theme === 'gargantua';
  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#090707' : '#F5F0E6');
  }

  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isDark));
    const tooltip = isDark ? 'Switch to Paper Mode' : 'Switch to Gargantua Mode';
    btn.setAttribute('title', tooltip);
    if (btn.hasAttribute('data-theme-icon-btn')) {
      btn.setAttribute('aria-label', tooltip);
    }
  });

  document.querySelectorAll<HTMLElement>('[data-theme-chip-value]').forEach((label) => {
    label.textContent = isDark ? 'GARGANTUA' : 'PAPER';
  });
}

function applyTheme(theme: ThemeMode, animate = false) {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (animate && !reduced) {
    root.classList.add('theme-switching');
    if (switchCleanupTimer) window.clearTimeout(switchCleanupTimer);
    switchCleanupTimer = window.setTimeout(() => {
      root.classList.remove('theme-switching');
    }, 280);
  }

  if (theme === 'gargantua') {
    root.dataset.theme = 'gargantua';
  } else {
    delete root.dataset.theme;
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable
  }

  syncThemeControls(theme);
}

function initThemeControls(signal: AbortSignal) {
  syncThemeControls(getCurrentTheme());

  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        const next: ThemeMode = getCurrentTheme() === 'gargantua' ? 'paper' : 'gargantua';
        applyTheme(next, true);
      },
      { signal },
    );
  });
}

function initScrollReveals(signal: AbortSignal) {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

  if (!targets.length) return;

  if (reduced || typeof IntersectionObserver === 'undefined') {
    document.documentElement.classList.remove('motion-ready');
    targets.forEach((el) => {
      el.dataset.revealed = 'true';
    });
    return;
  }

  // Assign crisp 50ms sibling stagger delays inside [data-reveal-stagger] groups
  document.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
    const step = Number(group.dataset.revealStagger) || 50;
    const children = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
    children.forEach((child, idx) => {
      const cappedDelay = Math.min(idx, 7) * step;
      child.style.setProperty('--reveal-delay', `${cappedDelay}ms`);
    });
  });

  document.documentElement.classList.add('motion-ready');

  const vh = window.innerHeight || 900;

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        el.dataset.revealed = 'true';
        revealObserver?.unobserve(el);
      });
    },
    {
      rootMargin: '0px 0px -6% 0px',
      threshold: 0.01,
    },
  );

  targets.forEach((el) => {
    if (el.closest('[hidden]')) {
      // Hidden tab panels are revealed immediately when activated
      el.dataset.revealed = 'true';
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.94) {
      el.dataset.revealed = 'true';
    } else {
      revealObserver?.observe(el);
    }
  });

  // Safety check on scroll end so fast jumps never leave elements unrevealed
  let scrollFallbackTimer: number | undefined;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollFallbackTimer) window.clearTimeout(scrollFallbackTimer);
      scrollFallbackTimer = window.setTimeout(() => {
        const curVh = window.innerHeight || 900;
        targets.forEach((el) => {
          if (el.dataset.revealed === 'true' || el.closest('[hidden]')) return;
          const rect = el.getBoundingClientRect();
          if (rect.top <= curVh * 1.02) {
            el.dataset.revealed = 'true';
            revealObserver?.unobserve(el);
          }
        });
      }, 140);
    },
    { passive: true, signal },
  );
}

function initMagneticPull(signal: AbortSignal) {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduced) return;

  const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'));
  if (!elements.length) return;

  elements.forEach((el) => {
    const maxPull = Math.min(5, Math.max(2, Number(el.dataset.magnetic) || 5));
    let rafId = 0;
    let tx = 0;
    let ty = 0;

    el.addEventListener(
      'pointermove',
      (e: PointerEvent) => {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        tx = Math.max(-maxPull, Math.min(maxPull, nx * maxPull));
        ty = Math.max(-maxPull, Math.min(maxPull, ny * maxPull));

        if (el.dataset.magneticActive !== 'true') {
          el.dataset.magneticActive = 'true';
        }

        if (!rafId) {
          rafId = window.requestAnimationFrame(() => {
            rafId = 0;
            el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
          });
        }
      },
      { signal },
    );

    el.addEventListener(
      'pointerleave',
      () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        delete el.dataset.magneticActive;
        el.style.transform = '';
      },
      { signal },
    );
  });
}

function cleanup() {
  if (pageAbortController) {
    pageAbortController.abort();
    pageAbortController = null;
  }
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }
}

function initThemeAndMotion() {
  cleanup();
  pageAbortController = new AbortController();
  const { signal } = pageAbortController;

  initThemeControls(signal);
  initScrollReveals(signal);
  initMagneticPull(signal);
}

document.addEventListener('astro:page-load', initThemeAndMotion);
document.addEventListener('astro:before-swap', cleanup);
