(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'cara-de-mau-theme';

  // Apply a saved choice before the stylesheet paints the menu. A blocked
  // storage API only makes the choice temporary; it never blocks the catalog.
  try {
    if (localStorage.getItem(key) === 'dark') root.dataset.theme = 'dark';
  } catch { /* Private mode or restricted tablet storage. */ }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('theme-toggle');
    const icon = toggle.querySelector('.theme-icon');
    function apply(dark) {
      root.dataset.theme = dark ? 'dark' : 'light';
      toggle.setAttribute('aria-pressed', String(dark));
      icon.textContent = dark ? '☀' : '☾';
    }
    apply(root.dataset.theme === 'dark');
    toggle.addEventListener('click', () => {
      const dark = root.dataset.theme !== 'dark';
      apply(dark);
      try { localStorage.setItem(key, dark ? 'dark' : 'light'); } catch { /* The current page still changes theme. */ }
    });
  });
})();
