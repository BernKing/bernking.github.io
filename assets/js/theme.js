(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  function updateLabel() {
    const next = root.classList.contains('light-mode') ? 'dark' : 'light';
    toggle.title = `Switch to ${next} mode`;
    toggle.setAttribute('aria-label', toggle.title);
  }

  toggle.addEventListener('click', () => {
    const light = root.classList.toggle('light-mode');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
    updateLabel();
  });
  updateLabel();
})();
