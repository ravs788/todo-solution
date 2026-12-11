(() => {
  'use strict';
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.card')];
  const groups = [...document.querySelectorAll('.metric-group, .metric-row')];
  function applyFilters() {
    let visible = 0;
    for (const card of cards) {
      card.hidden = filters.some(select => select.value && card.dataset[select.dataset.filter] !== select.value);
      if (!card.hidden) visible++;
    }
    for (const group of groups) {
      group.hidden = !group.querySelector('.card:not([hidden])');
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
  if (document.documentElement.dataset.live === 'true') {
    try {
      const saved = JSON.parse(sessionStorage.getItem('quality-dashboard-filters') || '{}');
      filters.forEach(select => { if ([...select.options].some(o => o.value === saved[select.dataset.filter])) select.value = saved[select.dataset.filter]; });
    } catch { /* Filters still work without storage. */ }
    let revision = document.documentElement.dataset.revision;
    let polling = false;
    setInterval(async () => {
      if (polling || document.hidden) return;
      polling = true;
      try {
        const response = await fetch('/revision', { cache: 'no-store' });
        if (!response.ok) return;
        const update = await response.json();
        if (revision && update.revision !== revision) {
          try { sessionStorage.setItem('quality-dashboard-filters', JSON.stringify(Object.fromEntries(filters.map(s => [s.dataset.filter, s.value])))); } catch { /* Reload remains useful. */ }
          location.reload();
        }
        revision = update.revision;
        const note = document.getElementById('live-status');
        if (note) note.textContent = update.issues ? 'Some local reports are incomplete or invalid; completed history is preserved. Check the dashboard terminal.' : 'Live report refresh active · checks every 2 seconds';
      } catch { /* A stopped local viewer must not break the report. */ }
      finally { polling = false; }
    }, 2000);
  }
  applyFilters();
})();
