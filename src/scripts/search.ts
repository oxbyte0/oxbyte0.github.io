/**
 * Full-text search over every writeup, commands and output included.
 * `npm run build` creates the index with Pagefind; the browser downloads only
 * the parts of it that a query needs.
 */
import { isRelevant } from '../lib/relevant.ts';
import { required } from './dom.ts';

interface Section {
  url: string;
  title: string;
  excerpt: string;
}
interface Result {
  url: string;
  excerpt: string;
  meta: { title: string; info?: string };
  sub_results: Section[];
}
interface Pagefind {
  init(): Promise<void>;
  debouncedSearch(
    query: string,
    options?: object,
    wait?: number,
  ): Promise<{ results: { data(): Promise<Result> }[] } | null>;
}

const LIMIT = 8;
const HINT = 'Try kerberoast, docker escape, SSTI or a CVE number.';
const INDEX = '/pagefind/pagefind.js';

const dialog = required<HTMLDialogElement>('#searchDialog');
const input = required<HTMLInputElement>('#searchInput');
const list = required('#searchResults');
const status = required('#searchStatus');

let engine: Promise<Pagefind> | undefined;
let active = -1;

async function load(): Promise<Pagefind> {
  const pagefind: Pagefind = await import(/* @vite-ignore */ INDEX);
  await pagefind.init();
  return pagefind;
}

const element = (tag: string, className: string, text = '') => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};

const marked = (html: string) => [...html.matchAll(/<mark>(.*?)<\/mark>/g)].map((match) => match[1] ?? '');

/** Pagefind escapes the page text and adds only <mark>. Rebuild it as nodes so nothing else can get in. */
function excerpt(html: string): HTMLElement {
  const node = element('span', 'result-why');
  const parsed = new DOMParser().parseFromString(html, 'text/html').body;
  for (const child of parsed.childNodes) {
    if (child.nodeName === 'MARK') {
      const mark = document.createElement('mark');
      mark.textContent = child.textContent;
      node.append(mark);
    } else node.append(child.textContent ?? '');
  }
  return node;
}

function option(result: Result, index: number): HTMLLIElement {
  // Go straight to the matching section when there is one.
  const section = result.sub_results.find((s) => s.url.includes('#'));
  const link = document.createElement('a');
  link.href = section?.url ?? result.url;
  link.id = `result-${index}`;
  link.tabIndex = -1;
  link.setAttribute('role', 'option');
  const meta = [section?.title, result.meta.info].filter(Boolean).join(', ');
  link.append(element('strong', '', result.meta.title), element('span', 'result-meta', meta));
  link.append(excerpt(section?.excerpt ?? result.excerpt));

  const item = document.createElement('li');
  item.setAttribute('role', 'none');
  item.append(link);
  return item;
}

function select(index: number): void {
  const options = [...list.querySelectorAll('a')];
  active = options.length ? (index + options.length) % options.length : -1;
  for (const [i, node] of options.entries()) node.setAttribute('aria-selected', String(i === active));
  const chosen = options[active];
  if (chosen) {
    input.setAttribute('aria-activedescendant', chosen.id);
    chosen.scrollIntoView({ block: 'nearest' });
  } else input.removeAttribute('aria-activedescendant');
}

function show(items: HTMLLIElement[], message: string): void {
  list.replaceChildren(...items);
  status.textContent = message;
  input.setAttribute('aria-expanded', String(items.length > 0));
  select(items.length ? 0 : -1);
}

async function run(): Promise<void> {
  const query = input.value.trim();
  if (!query) return show([], HINT);
  const pagefind = await (engine as Promise<Pagefind>);
  const found = await pagefind.debouncedSearch(query, {}, 120);
  if (!found) return; // a newer keystroke replaced this search
  const best = await Promise.all(found.results.slice(0, LIMIT).map((result) => result.data()));
  if (query !== input.value.trim()) return;

  const results = best.filter((result) => isRelevant(query, marked(result.excerpt)));
  const total = found.results.length - best.length + results.length;
  if (!results.length) return show([], `No writeup matches “${query}”. Try fewer or shorter words.`);
  const more = total > LIMIT ? `, showing the best ${LIMIT}` : '';
  show(results.map(option), `${total} ${total === 1 ? 'writeup' : 'writeups'}${more}`);
}

const failed = () => show([], 'Search could not load. Check your connection and try again.');

input.addEventListener('input', () => run().catch(failed));
input.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    select(active + (event.key === 'ArrowDown' ? 1 : -1));
  } else if (event.key === 'Enter') {
    event.preventDefault();
    list.querySelectorAll('a')[active]?.click();
  }
});
dialog.addEventListener('click', (event) => {
  const target = event.target as Element;
  if (target === dialog || target.closest('#searchResults a')) dialog.close();
});

/** Called each time the dialog opens. A failed download is retried next time. */
export async function start(): Promise<void> {
  if (!engine) {
    status.textContent = 'Loading…';
    engine = load();
  }
  try {
    await engine;
  } catch (error) {
    engine = undefined;
    throw error;
  }
  input.select();
  await run();
}
