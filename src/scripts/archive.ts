/** Archive filters and sorting. The choices live in the URL, so a view can be shared. */
import { countFor, FACETS, type Facet, type Item, matches, type Selection } from '../lib/facets.ts';
import { required } from './dom.ts';

/** Addresses used by earlier versions of the site: /archive/?diff=easy */
const RENAMED = { diff: 'difficulty' } as const;

const form = required<HTMLFormElement>('#filters');
const shelf = required('#shelf');
const count = required('#archiveCount');
const empty = required('#archiveEmpty');
const clear = required<HTMLButtonElement>('#clearFilters');
const more = required<HTMLDetailsElement>('.rail-more');

const rows = [...shelf.querySelectorAll<HTMLElement>('.entry')].map((node, order) => {
  const { os = '', difficulty = '', tag = '', text = '', rank, date = '', minutes } = node.dataset;
  const item: Item = { os, difficulty, tag: tag.split(' '), text };
  return { node, order, item, rank: Number(rank), minutes: Number(minutes), date, name: text };
});
const items = rows.map((row) => row.item);
type Row = (typeof rows)[number];

const SORTS: Record<string, (a: Row, b: Row) => number> = {
  newest: (a, b) => a.order - b.order,
  hardest: (a, b) => b.rank - a.rank || a.order - b.order,
  longest: (a, b) => b.minutes - a.minutes || a.order - b.order,
  name: (a, b) => a.name.localeCompare(b.name),
};

const value = (name: string) => String(new FormData(form).get(name) ?? '');
/** Selects a radio button. A value that doesn't exist changes nothing. */
const pick = (name: string, wanted: string) => {
  for (const input of form.elements) {
    if (input instanceof HTMLInputElement && input.name === name && input.value === wanted) input.checked = true;
  }
};

function update(): void {
  const chosen: Selection = { q: value('q'), os: value('os'), difficulty: value('difficulty'), tag: value('tag') };
  const sort = value('sort') || 'newest';

  let shown = 0;
  for (const { node, item } of rows) {
    node.hidden = !matches(item, chosen);
    if (!node.hidden) shown += 1;
  }
  shelf.append(...[...rows].sort(SORTS[sort] ?? SORTS.newest).map((row) => row.node));

  // Each option shows what choosing it would leave. Dead ends can't be chosen.
  for (const input of form.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    const facet = input.name as Facet;
    if (!FACETS.includes(facet) || !input.value) continue;
    const n = countFor(items, chosen, facet, input.value);
    required('.n', input.parentElement ?? form).textContent = String(n);
    input.disabled = n === 0 && !input.checked;
  }

  count.textContent = shown === rows.length ? `${shown} writeups` : `${shown} of ${rows.length} writeups`;
  empty.hidden = shown > 0;
  const filtered = Boolean(chosen.q || chosen.os || chosen.difficulty || chosen.tag);
  clear.hidden = !filtered;

  // Keep anything else in the address, such as a campaign tag that analytics has yet to read.
  const url = new URL(location.href);
  for (const old of Object.keys(RENAMED)) url.searchParams.delete(old);
  const state = { ...chosen, sort: sort === 'newest' ? '' : sort };
  for (const [name, choice] of Object.entries(state)) {
    if (choice) url.searchParams.set(name, choice);
    else url.searchParams.delete(name);
  }
  if (url.href !== location.href) history.replaceState(null, '', url);
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** Rows glide to their new places where the browser supports it. */
function animate(): void {
  if (calm.matches || !document.startViewTransition) {
    update();
    return;
  }
  const near = rows.filter(({ node }) => {
    const { top, bottom } = node.getBoundingClientRect();
    return bottom > -200 && top < innerHeight + 200;
  });
  for (const { node, order } of near) node.style.viewTransitionName = `row-${order}`;
  const transition = document.startViewTransition(update);
  transition.ready.catch(() => {}); // a quicker second choice skips this animation
  transition.finished.finally(() => {
    for (const { node } of near) node.style.viewTransitionName = '';
  });
}

const params = new URLSearchParams(location.search);
for (const [from, to] of Object.entries(RENAMED)) {
  const old = params.get(from);
  if (old) params.set(to, old);
}
for (const name of [...FACETS, 'sort']) if (params.has(name)) pick(name, params.get(name) ?? '');
required<HTMLInputElement>('[name="q"]', form).value = params.get('q') ?? '';
more.open = matchMedia('(min-width: 901px)').matches;

form.addEventListener('input', (event) =>
  (event.target as HTMLInputElement).type === 'search' ? update() : undefined,
);
form.addEventListener('submit', (event) => event.preventDefault());
document.addEventListener('change', (event) => {
  const target = event.target as HTMLInputElement;
  if (target.type === 'radio' && target.form === form) animate();
});
clear.addEventListener('click', () => {
  for (const facet of FACETS) pick(facet, '');
  required<HTMLInputElement>('[name="q"]', form).value = '';
  animate();
  required<HTMLInputElement>('[name="q"]', form).focus();
});
update();
