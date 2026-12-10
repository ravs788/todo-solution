(() => {
  'use strict';
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.card')];
  function applyFilters() {
    let visible = 0;
    for (const card of cards) {
      card.hidden = filters.some(select => select.value && card.dataset[select.dataset.filter] !== select.value);
      if (!card.hidden) visible++;
    }
    document.getElementById('result-count').textContent = `${visible} metric series shown`;
    document.getElementById('empty').hidden = visible !== 0;
  }
  filters.forEach(select => select.addEventListener('change', applyFilters));
  document.getElementById('reset').addEventListener('click', () => {
    filters.forEach(select => { select.value = ''; });
    applyFilters();
  });
  const themeButton = document.getElementById('theme');
  function setTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
  }
  let stored;
  try { stored = localStorage.getItem('quality-dashboard-theme'); } catch { /* File origins may disable storage. */ }
  setTheme(stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);
  themeButton.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme !== 'dark');
    try { localStorage.setItem('quality-dashboard-theme', document.documentElement.dataset.theme); } catch { /* Theme still works. */ }
  });
  applyFilters();
})();
