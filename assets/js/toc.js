(() => {
  const content = document.querySelector('.post-content');
  if (!content) return;
  const headings = [...content.querySelectorAll('h1, h2, h3, h4')]
    .filter(heading => !heading.closest('blockquote'));
  if (headings.length < 2) return;

  const desktop = window.matchMedia('(min-width: 1200px)');
  const toc = document.createElement('details');
  toc.className = 'article-toc';
  toc.open = desktop.matches;
  const summary = document.createElement('summary');
  const label = document.createElement('span');
  label.className = 'toc-label';
  label.textContent = 'On this page';
  const current = document.createElement('span');
  current.className = 'toc-current';
  summary.append(label, current);
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Table of contents');
  const list = document.createElement('ol');
  const links = [];
  const baseLevel = Math.min(...headings.map(heading => Number(heading.tagName[1])));
  let activeIndex = -1;

  headings.forEach((heading, index) => {
    if (!heading.id) {
      const base = heading.textContent.trim().toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') || 'section';
      let id = base;
      let suffix = 1;
      while (document.getElementById(id)) id = `${base}-${suffix++}`;
      heading.id = id;
    }
    const item = document.createElement('li');
    item.style.setProperty('--toc-level', Number(heading.tagName[1]) - baseLevel);
    const link = document.createElement('a');
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent;
    link.addEventListener('click', () => {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      if (!desktop.matches) toc.open = false;
      setActive(index);
    });
    item.appendChild(link);
    list.appendChild(item);
    links.push(link);
  });

  function revealActive() {
    if (!toc.open || activeIndex < 0) return;
    const link = links[activeIndex];
    const itemRect = link.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    if (itemRect.top < navRect.top || itemRect.bottom > navRect.bottom) {
      // Scroll just the index, never the article itself.
      nav.scrollTop += itemRect.top - navRect.top - nav.clientHeight / 3;
    }
  }

  function setActive(index) {
    if (index === activeIndex) return;
    if (activeIndex >= 0) links[activeIndex].removeAttribute('aria-current');
    activeIndex = index;
    links[index].setAttribute('aria-current', 'location');
    current.textContent = headings[index].textContent;
    current.title = current.textContent;
    revealActive();
  }

  nav.appendChild(list);
  toc.append(summary, nav);
  content.before(toc);
  content.closest('main').classList.add('has-article-toc');

  // Where a heading lands after a jump, read from the CSS so the two stay in
  // sync at every breakpoint and font size. The extra 4px absorbs rounding.
  function landingOffset() {
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const margin = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0;
    return padding + margin + 4;
  }

  // Find the preceding heading, including when scrolling up or crossing long
  // sections with no heading visible. Binary search avoids scanning the page.
  function updatePosition() {
    if (content.getBoundingClientRect().bottom <= window.innerHeight) {
      setActive(headings.length - 1);
      return;
    }
    const threshold = landingOffset();
    let low = 0;
    let high = headings.length - 1;
    let index = 0;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      if (headings[middle].getBoundingClientRect().top <= threshold) {
        index = middle;
        low = middle + 1;
      } else high = middle - 1;
    }
    setActive(index);
  }

  let scheduled = false;
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      updatePosition();
    });
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(content);
  desktop.addEventListener('change', () => {
    toc.open = desktop.matches;
    scheduleUpdate();
  });
  toc.addEventListener('toggle', revealActive);
  toc.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !desktop.matches && toc.open) {
      toc.open = false;
      summary.focus();
    }
  });
  updatePosition();
})();
