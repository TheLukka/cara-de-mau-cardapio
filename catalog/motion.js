(() => {
  'use strict';
  const root = document.documentElement;
  const pin = document.querySelector('.landing-pin');
  const cover = document.querySelector('.landing-scene');
  const catalog = document.querySelector('.catalog-surface');
  const catalogRoute = document.querySelector('.catalog-route');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nativeTimeline = CSS.supports('animation-timeline: scroll(root block)') && CSS.supports('animation-range: 0px 1px');
  let enabled = false;
  let distance = 1;
  let viewportWidth = 0;
  let lastProgress = -1;
  let frame = 0;

  const clamp = value => Math.min(1, Math.max(0, value));
  const ease = value => value * value * (3 - 2 * value);

  function render() {
    frame = 0;
    if (!enabled) return;
    const progress = clamp(window.scrollY / distance);
    if (progress === lastProgress) return;
    lastProgress = progress;
    root.classList.toggle('catalog-entered', progress >= 1);
    // Native timelines keep the visual progress on the browser's scroll clock.
    // Both fades are viewport-sized. Revealing the opaque catalog beneath a
    // fading cover gives the same crossfade without compositing a 120-card
    // translucent surface. Keep compositing bounded on mobile devices.
    if (!nativeTimeline) {
      const outgoing = ease(progress);
      cover.style.opacity = (1 - outgoing).toFixed(4);
      cover.style.transform = `scale(${(1 - outgoing * 0.16).toFixed(4)})`;
      pin.style.opacity = (1 - ease(clamp((progress - 0.1) / 0.9))).toFixed(4);
    }
    const inCatalog = progress > 0.55;
    if (cover.inert !== inCatalog) cover.inert = inCatalog;
    if (catalog.inert === inCatalog) catalog.inert = !inCatalog;
  }

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function reserveCatalogHeight() {
    // Reserve the full document height while only a viewport-sized catalog
    // window is sticky. Read on content resize, never on scroll frames.
    if (enabled) catalogRoute.style.minHeight = `${catalog.scrollHeight + distance}px`;
    else catalogRoute.style.removeProperty('min-height');
  }

  function measure(force = false) {
    // Freeze the runway during a gesture and while using the catalog. Mobile
    // toolbars/keyboards resize the height, but must not move the anchor or
    // disable the scene halfway through a scroll. Width/orientation changes
    // and resizing at the top may safely establish a new geometry.
    if (!force && innerWidth === viewportWidth && (scrollY > 1 || document.activeElement?.matches('input,select,textarea'))) return;
    viewportWidth = innerWidth;
    distance = Math.max(1, innerHeight);
    enabled = !reduced.matches && distance >= 420;
    root.style.setProperty('--scene-height', `${distance}px`);
    root.style.setProperty('--scene-runway', `${distance}px`);
    root.classList.toggle('scene-ready', enabled);
    root.classList.toggle('scene-native', enabled && nativeTimeline);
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
  reduced.addEventListener('change', () => measure(true));
  const contentResize = new ResizeObserver(reserveCatalogHeight);
  for (const section of catalog.children) contentResize.observe(section);
  measure();
})();
