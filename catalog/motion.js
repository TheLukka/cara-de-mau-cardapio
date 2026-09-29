(() => {
  'use strict';
  const root = document.documentElement;
  const pin = document.querySelector('.landing-pin');
  const cover = document.querySelector('.landing-scene');
  const catalog = document.querySelector('.catalog-surface');
  const catalogRoute = document.querySelector('.catalog-route');
  const motionElements = document.querySelectorAll('.scene-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nativeTimeline = CSS.supports('animation-timeline: scroll(root block)') && CSS.supports('animation-range: 0px 1px');
  let enabled = false;
  let distance = 1;
  let viewportWidth = 0;
  let lastProgress = -1;
  let frame = 0;
  let navigation = null;
  let animations = [];

  const clamp = value => Math.min(1, Math.max(0, value));
  const ease = value => value * value * (3 - 2 * value);

  function collectAnimations() {
    // Use exactly the same CSS choreography in browsers without scroll timelines.
    // Only collect on setup and when releasing/re-pinning the catalog, never
    // measure the 120-card list on scroll frames.
    animations = nativeTimeline ? [] : Array.from(motionElements).flatMap(element =>
      element.getAnimations().filter(animation => animation.animationName?.startsWith('voyage-')));
  }

  function finishNavigation(target) {
    const hash = `#${target.id}`;
    if (location.hash !== hash) history.pushState(null, '', hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }

  function render(now = performance.now()) {
    frame = 0;
    if (!enabled) return;
    let destination = null;
    if (navigation) {
      const elapsed = clamp((now - navigation.started) / 900);
      window.scrollTo({ top: navigation.from + (navigation.to - navigation.from) * ease(elapsed), behavior: 'instant' });
      if (elapsed === 1) {
        destination = navigation.target;
        navigation = null;
      }
    }
    const progress = clamp(window.scrollY / distance);
    if (progress !== lastProgress) {
      lastProgress = progress;
      const entered = progress >= 1;
      if (root.classList.contains('catalog-entered') !== entered) {
        root.classList.toggle('catalog-entered', entered);
        collectAnimations();
      }
      for (const animation of animations) animation.currentTime = progress * 1000;
      // Keep exposed controls usable while the two scenes overlap.
      const inCatalog = progress > 0.22;
      const leavingCover = progress > 0.55;
      if (cover.inert !== leavingCover) cover.inert = leavingCover;
      if (catalog.inert === inCatalog) catalog.inert = !inCatalog;
    }
    if (destination) finishNavigation(destination);
    if (navigation) requestRender();
  }

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function reserveCatalogHeight() {
    // Only the clipped viewport window moves; the full catalog stays opaque.
    if (enabled) catalogRoute.style.minHeight = `${catalog.scrollHeight + distance}px`;
    else catalogRoute.style.removeProperty('min-height');
  }

  function cancelNavigation() {
    navigation = null;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#sabores"],a[href="#inicio"]');
    if (!link || !enabled || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    const to = target.id === 'sabores' ? distance : 0;
    if (event.detail === 0 || Math.abs(scrollY - to) < 1) {
      cancelNavigation();
      window.scrollTo({ top: to, behavior: 'instant' });
      render();
      finishNavigation(target);
    }
    else {
      // A consistent button journey; touch/wheel scrolling remains native.
      navigation = { from: scrollY, to, target, started: performance.now() };
      requestRender();
    }
  });

  function measure(force = false) {
    // Freeze the runway during a gesture and while using the catalog. Mobile
    // toolbars/keyboards resize the height, but must not move the anchor or
    // disable the scene halfway through a scroll. Width/orientation changes
    // and resizing at the top may safely establish a new geometry.
    if (!force && innerWidth === viewportWidth && (scrollY > 1 || document.activeElement?.matches('input,select,textarea'))) return;
    cancelNavigation();
    viewportWidth = innerWidth;
    distance = Math.max(1, innerHeight);
    enabled = !reduced.matches && distance >= 420;
    root.style.setProperty('--scene-height', `${distance}px`);
    root.style.setProperty('--scene-runway', `${distance}px`);
    root.classList.toggle('scene-ready', enabled);
    root.classList.toggle('scene-native', enabled && nativeTimeline);
    collectAnimations();
    lastProgress = -1;
    if (enabled) {
      render();
    } else {
      root.classList.remove('catalog-entered');
      for (const element of [pin, cover, catalog]) {
        element.removeAttribute('style');
        element.inert = false;
      }
    }
    reserveCatalogHeight();
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', () => measure(), { passive: true });
  window.addEventListener('pageshow', () => measure());
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'popstate', 'hashchange']) {
    window.addEventListener(type, cancelNavigation, { passive: true });
  }
  window.addEventListener('keydown', event => {
    if (['Escape', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) cancelNavigation();
  });
  reduced.addEventListener('change', () => measure(true));
  const contentResize = new ResizeObserver(reserveCatalogHeight);
  for (const section of catalog.children) contentResize.observe(section);
  measure();
})();
