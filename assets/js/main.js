/* The page, links and service disclosures also work without this file. */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  const compact = window.matchMedia('(max-width: 48rem)');

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('span').textContent = open ? 'Close' : 'Menu';
    nav.hidden = compact.matches && !open;
  }

  function sizeMenu() {
    menu.hidden = !compact.matches;
    setMenu(false);
  }

  menu.addEventListener('click', () => setMenu(nav.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact.matches && !nav.hidden) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (compact.matches && !menu.contains(event.target)) setMenu(false);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  compact.addEventListener('change', sizeMenu);
  sizeMenu();

  const choices = document.querySelector('.choices');
  const buttons = [...choices.querySelectorAll('button')];
  const examples = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));

  function selectExample(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      examples[i].hidden = i !== index;
    });
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => selectExample(index));
  });
  selectExample(0);
  choices.hidden = false;

  // Keep the highlighted link in sync with deep links and manual scrolling.
  const links = [...header.querySelectorAll('a[href^="#"]:not(.brand)')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let pending = false;
  let current = -1;

  function updateSection() {
    pending = false;
    const marker = window.innerHeight * 0.34;
    let active = -1;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= marker) active = i;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      active = links.length - 1;
    }
    if (active === current) return;
    links[current]?.removeAttribute('aria-current');
    links[active]?.setAttribute('aria-current', 'location');
    current = active;
  }

  function refresh() {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(updateSection);
  }

  window.addEventListener('scroll', refresh, { passive: true });
  window.addEventListener('resize', refresh);
  window.addEventListener('pageshow', () => {
    sizeMenu();
    refresh();
  });
  document.addEventListener('toggle', refresh, true);
  updateSection();

  // An entrance effect must never be required to reveal page content.
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      observer.unobserve(element);
      if (!reducedMotion.matches && !element.matches(':focus-within')) {
        element.classList.add('entered');
      }
    }
  }, { rootMargin: '0px 0px -5% 0px' });

  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
})();
