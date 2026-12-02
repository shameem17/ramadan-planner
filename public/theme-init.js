// Applies the saved theme before first paint. Mirrors src/stores/preferences.ts.
try {
  var saved = JSON.parse(localStorage.getItem('rc-preferences') || '{}').state || {}
  var dark = saved.theme === 'dark' || (saved.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
} catch (e) {
  /* storage blocked: CSS defaults to light */
}
