(() => {
  document.querySelectorAll('.post-content pre').forEach(block => {
    block.tabIndex = 0;
    block.setAttribute('role', 'region');
    block.setAttribute('aria-label', 'Code example');
  });
  if (typeof mediumZoom === 'function') {
    const zoom = mediumZoom('.post-content img', { margin: 20, background: 'rgba(0,0,0,0.9)' });
    zoom.getImages().forEach(img => {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', `Enlarge image: ${img.alt || 'article illustration'}`);
      img.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          zoom.open({ target: img });
        }
      });
    });
  }
})();
