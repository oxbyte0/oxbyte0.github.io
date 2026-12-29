/** Runs on every page. Page-specific modules load only where they're needed. */
import { required, save } from './dom.ts';

const root = document.documentElement;
const themeColor = required<HTMLMetaElement>('meta[name="theme-color"]');

/* Theme */
function applyTheme(theme: string): void {
  root.dataset.theme = theme;
  themeColor.content = getComputedStyle(document.body).backgroundColor;
}
applyTheme(root.dataset.theme ?? 'dark');
required('#themeToggle').addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(next);
  save('theme', next);
});

/* Search: "/", Ctrl+K, Cmd+K, or any [data-open-search] button */
const dialog = required<HTMLDialogElement>('#searchDialog');

function openSearch(): void {
  dialog.showModal();
  import('./search.ts')
    .then((search) => search.start())
    .catch(() => {
      required('#searchStatus').textContent = 'Search could not load. Check your connection and try again.';
    });
}
for (const button of document.querySelectorAll('[data-open-search]')) button.addEventListener('click', openSearch);

document.addEventListener('keydown', (event) => {
  const typing = event.target instanceof Element && event.target.closest('input, textarea, select');
  const command = event.ctrlKey || event.metaKey;
  const slash = event.key === '/' && !typing && !command && !event.altKey;
  if (dialog.open || !(slash || (command && event.key.toLowerCase() === 'k'))) return;
  event.preventDefault();
  openSearch();
});

for (const button of document.querySelectorAll('[data-print]')) button.addEventListener('click', () => print());

/* The address appears only when someone asks for it. */
for (const button of document.querySelectorAll<HTMLElement>('[data-contact]')) {
  button.addEventListener('click', () => open(atob(button.dataset.contact ?? ''), '_blank', 'noopener,noreferrer'));
}

/* Page modules */
if (document.querySelector('.post')) import('./post.ts');
if (document.querySelector('#filters')) import('./archive.ts');

/* Retire the service worker the previous site installed. See public/sw.js. */
navigator.serviceWorker?.getRegistrations().then((all) => {
  for (const registration of all) registration.unregister();
});
