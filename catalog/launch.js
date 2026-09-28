(() => {
  'use strict';
  // This small blocking script runs before first paint. It is an external,
  // same-origin file because the production CSP intentionally forbids inline JS.
  if (location.hash) return;
  const root = document.documentElement;
  root.classList.add('launch-pending');
  const parsed = new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));

  function initialize() {
    if (document.readyState === 'loading') return;
    document.removeEventListener('readystatechange', initialize);
    // interactive fires after parsing but BEFORE deferred scripts. Their network
    // latency cannot prevent the intro, its deadline, Escape or Skip from working.
    const content = document.getElementById('site-content');
    const skip = document.querySelector('.launch-skip');
    const logo = document.querySelector('.launch-logo');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    let finished = false;
    let started = false;
    content.inert = true;

    function release(immediate = false) {
      if (finished) return;
      finished = true;
      document.removeEventListener('keydown', onEscape);
      document.removeEventListener('visibilitychange', begin);
      const restore = () => {
        const focusCover = document.activeElement === skip;
        // Start the cover entrance when it is actually uncovered, including Skip.
        root.classList.toggle('launch-reveal', !reduced.matches);
        root.classList.remove('launch-pending', 'launch-started', 'launch-exiting');
        content.inert = false;
        if (focusCover) {
          const heading = document.getElementById('hero-title');
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      };
      if (immediate || reduced.matches) restore();
      else {
        root.classList.add('launch-exiting');
        setTimeout(restore, 720);
      }
    }

    function onEscape(event) {
      if (event.key === 'Escape') release(true);
    }
    function decode(image) {
      return image?.decode ? image.decode().catch(() => {}) : Promise.resolve();
    }
    function begin() {
      if (started || finished || document.hidden) return;
      started = true;
      Promise.race([decode(logo), wait(800)]).then(() => {
        if (finished) return;
        root.classList.add('launch-started');
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const ready = Promise.all([parsed, decode(document.querySelector('.hero-photo img'))]);
          Promise.all([wait(reduced.matches ? 650 : 3300), Promise.race([ready, wait(3600)])]).then(() => release());
        }));
      });
    }
    skip.addEventListener('click', () => release(true));
    document.addEventListener('keydown', onEscape);
    document.addEventListener('visibilitychange', begin);
    window.addEventListener('pageshow', event => { if (event.persisted) release(true); });
    begin();
  }

  document.addEventListener('readystatechange', initialize);
})();
