(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const image = hero.querySelector('.hero-photo img');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const revealTargets = [...document.querySelectorAll('.intro-title, .intro-copy, .intro-stat, .section-heading')];

  if (root.classList.contains('launch-pending')) {
    const skip = document.querySelector('.launch-skip');
    const heading = document.getElementById('hero-title');
    const surroundings = [document.querySelector('.skip-link'), document.querySelector('.site-header'), document.querySelector('main'), document.querySelector('.site-footer')];
    surroundings.forEach(element => { element.inert = true; element.dataset.launchInert = ''; });
    let finished = false;

    function release(immediate = false) {
      if (finished) return;
      finished = true;
      document.removeEventListener('keydown', onEscape);
      reducedMotion.removeEventListener?.('change', onMotionChange);
      if (!immediate) root.classList.add('launch-exiting', 'launch-reveal');
      else root.classList.remove('launch-pending');
      const restore = () => {
        root.classList.remove('launch-pending', 'launch-exiting');
        surroundings.forEach(element => { element.inert = false; delete element.dataset.launchInert; });
        if (document.activeElement === skip) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      };
      if (immediate) restore();
      else setTimeout(restore, 760);
    }

    function onEscape(event) {
      if (event.key === 'Escape') release(true);
    }
    function onMotionChange() {
      if (reducedMotion.matches) release(true);
    }
    skip.addEventListener('click', () => release(true));
    document.addEventListener('keydown', onEscape);
    reducedMotion.addEventListener?.('change', onMotionChange);

    if (reducedMotion.matches || window.scrollY > 0) release(true);
    else {
      const imageReady = image.decode ? image.decode().catch(() => {}) : new Promise(resolve => {
        if (image.complete) resolve();
        else {
          image.addEventListener('load', resolve, { once: true });
          image.addEventListener('error', resolve, { once: true });
        }
      });
      Promise.all([
        Promise.race([imageReady, new Promise(resolve => setTimeout(resolve, 1900))]),
        new Promise(resolve => setTimeout(resolve, 1150))
      ]).then(() => release());
    }
  }

  if (reducedMotion.matches) return;

  let frame = 0;
  function updateParallax() {
    frame = 0;
    if (reducedMotion.matches) return;
    const traveled = Math.max(0, window.scrollY);
    const progress = Math.min(1, traveled / (hero.offsetHeight * 0.78));
    hero.style.setProperty('--hero-travel', `${Math.min(65, traveled * 0.115).toFixed(1)}px`);
    hero.style.setProperty('--hero-fade', (1 - progress * 0.94).toFixed(3));
  }
  function requestParallax() {
    if (!frame) frame = requestAnimationFrame(updateParallax);
  }
  window.addEventListener('scroll', requestParallax, { passive: true });
  updateParallax();

  let observer;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -24px 0px', threshold: 0.08 });
    revealTargets.forEach(element => {
      if (element.getBoundingClientRect().top < window.innerHeight - 24) return;
      element.classList.add('reveal-pending');
      observer.observe(element);
    });
  }
  reducedMotion.addEventListener?.('change', () => {
    if (reducedMotion.matches) {
      hero.style.removeProperty('--hero-travel');
      hero.style.removeProperty('--hero-fade');
      revealTargets.forEach(element => { element.classList.remove('reveal-pending'); });
      observer?.disconnect();
    } else updateParallax();
  });
})();
