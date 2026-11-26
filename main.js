// Progressive enhancement only: the page is complete without this file.

// 1. Memory graph: cycle write -> read -> revise, and let each question drive its own step.
(() => {
  const fig = document.getElementById('memory-graph');
  if (!fig) return;
  const phases = ['write', 'read', 'revise'];
  const items = [...document.querySelectorAll('.questions li[data-phase]')];
  const toggle = fig.querySelector('.mg-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP_MS = 4600;
  let index = 0, timer = null, userPaused = false, held = false, visible = true;

  // With reduced motion the figure stays in its resting state: the whole graph and all three notes.
  if (!reduced) fig.classList.add('js');

  const show = (phase) => {
    fig.dataset.phase = phase;
    items.forEach((li) => li.classList.toggle('is-active', li.dataset.phase === phase));
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => {
    if (timer || reduced || userPaused || held || !visible) return;
    timer = setInterval(() => { index = (index + 1) % phases.length; show(phases[index]); }, STEP_MS);
  };

  items.forEach((li) => {
    if (reduced) return;
    const hold = () => { held = true; stop(); index = phases.indexOf(li.dataset.phase); show(phases[index]); };
    const release = () => { held = false; start(); };
    li.addEventListener('mouseenter', hold);
    li.addEventListener('focus', hold);
    li.addEventListener('mouseleave', release);
    li.addEventListener('blur', release);
  });

  if (!reduced && toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      userPaused = !userPaused;
      toggle.setAttribute('aria-pressed', String(userPaused));
      toggle.textContent = userPaused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-label', (userPaused ? 'Play' : 'Pause') + ' the memory graph animation');
      userPaused ? stop() : start();
    });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    }, { threshold: 0.2 }).observe(fig);
  }

  if (!reduced) { show(phases[0]); start(); }
})();

// 2. Hovering a project marks its papers in the publication list.
document.querySelectorAll('.project[data-pubs]').forEach((project) => {
  const pubs = project.dataset.pubs.split(' ').map((key) => document.getElementById('pub-' + key)).filter(Boolean);
  const mark = (on) => pubs.forEach((li) => li.classList.toggle('is-linked', on));
  project.addEventListener('mouseenter', () => mark(true));
  project.addEventListener('mouseleave', () => mark(false));
  project.addEventListener('focusin', () => mark(true));
  project.addEventListener('focusout', () => mark(false));
});

// 3. The nav marks the section in view.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const links = new Map([...document.querySelectorAll('.nav nav a')].map((a) => [a.getAttribute('href').slice(1), a]));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a, id) => a.classList.toggle('is-current', id === entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const el = document.getElementById(id); if (el) observer.observe(el); });
})();
