/* Runs before first paint: sets the saved theme, and connects page transitions. */
(() => {
  const root = document.documentElement;
  let saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch {
    // Storage is blocked. Follow the system.
  }
  root.dataset.theme = saved ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  root.classList.add('js');

  /* The machine name you open travels to its place on the next page, and back again. */
  const nameFor = (url) => {
    const slug = url && new URL(url).pathname.split('/')[1];
    return slug ? document.querySelector(`main [data-name="${CSS.escape(slug)}"]`) : null;
  };
  const connect = (transition, element) => {
    if (!transition || !element) return;
    element.style.viewTransitionName = 'machine';
    transition.finished.finally(() => {
      element.style.viewTransitionName = '';
    });
  };
  const other = (from, to) => nameFor(to) ?? nameFor(from);
  addEventListener('pageswap', (event) => {
    connect(event.viewTransition, other(location.href, event.activation?.entry?.url));
  });
  addEventListener('pagereveal', (event) => {
    connect(event.viewTransition, other(location.href, globalThis.navigation?.activation?.from?.url));
  });
})();
