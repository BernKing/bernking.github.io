(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  function updateLabel() {
    const dark = root.classList.contains('dark-mode');
    toggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
    toggle.title = toggle.getAttribute('aria-label');
  }

  toggle.addEventListener('click', () => {
    const theme = root.classList.contains('dark-mode') ? 'light' : 'dark';
    root.classList.toggle('dark-mode', theme === 'dark');
    root.classList.toggle('light-mode', theme === 'light');
    root.style.colorScheme = theme;
    try { localStorage.setItem('theme', theme); } catch (e) {}
    updateLabel();
  });
  updateLabel();
})();
