// Resolve the saved appearance before CSS loads to avoid a flash of the wrong theme.
(() => {
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  try {
    const saved = JSON.parse(localStorage.getItem('tally.app.v1'))?.settings?.theme;
    if (['system', 'light', 'dark'].includes(saved)) preference = saved;
  } catch {}
  function apply(value = 'system') {
    preference = ['system', 'light', 'dark'].includes(value) ? value : 'system';
    const resolved = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#121313' : '#f5f7f2');
  }
  system.addEventListener('change', () => { if (preference === 'system') apply(); });
  window.TallyTheme = { apply };
  apply(preference);
})();
