/* Sets the colour theme before first paint */
(function () {
  var t = null;
  try { t = localStorage.getItem('cl-theme'); } catch (e) { }
  document.documentElement.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
})();
