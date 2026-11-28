const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const topbar = document.querySelector('.topbar');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function closeMenu({ returnFocus = false } = {}) {
  if (!topbar?.classList.contains('menu-open')) return;
  topbar.classList.remove('menu-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation menu');
  if (returnFocus) menuToggle?.focus();
}

function selectTab(tab, { scroll = false } = {}) {
  if (!tab) return;
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    const panel = document.getElementById(item.getAttribute('aria-controls'));
    if (panel) panel.hidden = !selected;
  });
  closeMenu();

  if (scroll) {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    panel?.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }
}

menuToggle?.addEventListener('click', () => {
  const isOpen = topbar?.classList.toggle('menu-open') ?? false;
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
});

tabs.forEach((tab) => {
  tab.addEventListener('click', () => selectTab(tab, { scroll: true }));
  tab.addEventListener('keydown', (event) => {
    const current = tabs.indexOf(tab);
    let next = null;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== null) {
      event.preventDefault();
      tabs[next].focus();
      selectTab(tabs[next], { scroll: true });
    }
  });
});

document.addEventListener('pointerdown', (event) => {
  if (topbar?.classList.contains('menu-open') && !topbar.contains(event.target)) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu({ returnFocus: true });
});

document.querySelectorAll('[data-select-tab]').forEach((button) => {
  button.addEventListener('click', () => {
    const target = document.getElementById(button.dataset.selectTab);
    selectTab(target, { scroll: true });
    target?.focus();
  });
});

if ('IntersectionObserver' in window) {
  const panelObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const tab = tabs.find((item) => item.getAttribute('aria-controls') === entry.target.id);
      if (tab) tabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
    });
  }, { rootMargin: '-72px 0px -45% 0px', threshold: 0.01 });

  document.querySelectorAll('.tab-panel').forEach((panel) => panelObserver.observe(panel));
}
