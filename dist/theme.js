// Resolve the saved appearance before CSS loads to avoid a flash of the wrong theme.
(() => {
  const root = document.documentElement;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  root.toggleAttribute('data-ios-standalone', ios &&
    (navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches));
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const statusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  let preference = 'system';
  try {
    const saved = JSON.parse(localStorage.getItem('tally.app.v1'))?.settings?.theme;
    if (['system', 'light', 'dark'].includes(saved)) preference = saved;
  } catch {}
  function apply(value = 'system') {
    preference = ['system', 'light', 'dark'].includes(value) ? value : 'system';
    const resolved = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#000000' : '#ffffff');
    statusBar?.setAttribute('content', resolved === 'dark' ? 'black' : 'default');
  }
  const systemChanged=()=>{if(preference==='system')apply();};
  if(system.addEventListener)system.addEventListener('change',systemChanged);
  else system.addListener(systemChanged);
  window.TallyTheme = { apply };
  apply(preference);
})();
