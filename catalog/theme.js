(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'cara-de-mau-theme';

  // Start dark, including when storage is empty, invalid or unavailable.
  // An explicit light choice is applied before the menu's first paint.
  root.dataset.theme = 'dark';
  try {
    if (localStorage.getItem(key) === 'light') root.dataset.theme = 'light';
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
