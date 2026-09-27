(() => {
  'use strict';
  const root = document.documentElement;
  const track = document.querySelector('.landing-track');
  const pin = document.querySelector('.landing-pin');
  const cover = document.querySelector('.landing-scene');
  const catalog = document.querySelector('.catalog-surface');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const room = matchMedia('(min-height: 420px)');
  let enabled = false;
  let distance = 1;
  let frame = 0;

  const clamp = value => Math.min(1, Math.max(0, value));
  const ease = value => value * value * (3 - 2 * value);

  function render() {
    frame = 0;
    if (!enabled) return;
    const traveled = Math.max(0, window.scrollY - track.offsetTop);
    const progress = clamp(traveled / distance);
    const outgoing = ease(progress);
    const incoming = ease(clamp((progress - 0.1) / 0.9));

    cover.style.opacity = (1 - outgoing).toFixed(4);
    cover.style.transform = `scale(${(1 - outgoing * 0.16).toFixed(4)}) translate3d(0,${(-outgoing * 24).toFixed(1)}px,0)`;
    // Cancel document movement during the transition. At its end this reaches
    // zero, so the same catalog continues in normal flow (no cloned cards).
    catalog.style.transform = `translate3d(0,${(-Math.max(0, distance - traveled) + (1 - incoming) * 64).toFixed(1)}px,0)`;
    catalog.style.opacity = incoming.toFixed(4);
    catalog.style.borderRadius = `${((1 - incoming) * 28).toFixed(1)}px ${((1 - incoming) * 28).toFixed(1)}px 0 0`;
    catalog.classList.toggle('scene-visible', incoming > 0);
    cover.inert = progress > 0.55;
    catalog.inert = progress <= 0.55;
  }

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function measure() {
    // svh keeps the runway stable when iOS hides its toolbars; dvh lets the
    // pinned cover continue filling the visible screen as the bars move.
    enabled = !reduced.matches && room.matches;
    root.classList.toggle('scene-ready', enabled);
    if (enabled) {
      distance = Math.max(1, track.offsetHeight - pin.offsetHeight);
      render();
    } else {
      for (const element of [cover, catalog]) {
        element.removeAttribute('style');
        element.inert = false;
      }
      catalog.classList.remove('scene-visible');
    }
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('pageshow', measure);
  reduced.addEventListener('change', measure);
  room.addEventListener('change', measure);
  measure();
})();
