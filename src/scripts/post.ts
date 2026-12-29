/** Writeup pages: code buttons, full-size screenshots, contents highlight, sharing. */
import { copyText, required } from './dom.ts';

/* Code blocks. One listener covers every block on the page. */
required('.post-body').addEventListener('click', (event) => {
  const target = event.target as Element;
  const block = target.closest('.code');

  const copy = target.closest<HTMLButtonElement>('.copy-btn');
  if (copy && block) copyText(copy, block.querySelector('code')?.textContent?.trimEnd() ?? '');

  const unfold = target.closest<HTMLButtonElement>('.unfold-btn');
  if (unfold && block) {
    unfold.dataset.label ??= unfold.textContent ?? '';
    const open = block.classList.toggle('open');
    unfold.setAttribute('aria-expanded', String(open));
    unfold.textContent = open ? 'Show less' : unfold.dataset.label;
    if (!open) block.scrollIntoView({ block: 'nearest' });
  }
});

/* Screenshots open full size. Each becomes a real button for keyboard users. */
let lightbox: HTMLDialogElement | undefined;

function zoom(source: HTMLImageElement): void {
  if (!lightbox) {
    lightbox = document.createElement('dialog');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('aria-label', 'Screenshot');
    lightbox.addEventListener('click', () => lightbox?.close());
    document.body.append(lightbox);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close';
  const image = source.cloneNode() as HTMLImageElement;
  for (const name of ['role', 'tabindex', 'loading']) image.removeAttribute(name);
  image.sizes = '100vw';
  lightbox.replaceChildren(image, close);
  lightbox.showModal();
}

for (const image of document.querySelectorAll<HTMLImageElement>('.post-body img')) {
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', `${image.alt}. Open full size`);
  image.addEventListener('click', () => zoom(image));
  image.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    zoom(image);
  });
}

/* Sharing */
const link = required<HTMLButtonElement>('#copyLink');
link.addEventListener('click', () => copyText(link, link.dataset.url ?? location.href));
window.addEventListener('beforeprint', () => {
  // Lazy images that haven't loaded yet would print as blanks.
  for (const image of document.querySelectorAll('img')) image.loading = 'eager';
});

/* Highlight the section being read in the side contents. */
const toc = document.querySelector<HTMLElement>('#sideToc');
if (toc) {
  const sections = [...toc.querySelectorAll('a')].flatMap((anchor) => {
    const heading = document.getElementById(decodeURIComponent(anchor.hash.slice(1)));
    return heading ? [{ anchor, heading }] : [];
  });
  let current: HTMLAnchorElement | undefined;

  const update = () => {
    const reached = sections.filter((s) => s.heading.getBoundingClientRect().top <= 140);
    const anchor = (reached.at(-1) ?? sections[0])?.anchor;
    if (!anchor || anchor === current) return;
    current?.removeAttribute('aria-current');
    anchor.setAttribute('aria-current', 'location');
    current = anchor;
    // Scroll the list itself, never the page.
    const offset = anchor.offsetTop - toc.offsetTop;
    if (offset < toc.scrollTop + 40 || offset > toc.scrollTop + toc.clientHeight - 60) {
      toc.scrollTop = offset - toc.clientHeight / 2;
    }
  };

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  window.addEventListener('scroll', schedule, { passive: true });
  update();
}
