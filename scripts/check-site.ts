/** Checks the finished site in dist/: links, anchors, page basics and the security policy. */
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { blocklistFrom } from './lib/lint-writeup.ts';

const DIST = 'dist';
const MUST_EXIST = ['404.html', 'CNAME', 'feed.xml', 'robots.txt', 'sitemap.xml', 'pagefind/pagefind.js'];
const MAX_KB = { page: 600, scripts: 40, styles: 40 };

const problems = MUST_EXIST.filter((file) => !existsSync(join(DIST, file))).map((file) => `missing file: ${file}`);
const pages = globSync(`${DIST}/**/*.html`);
const decode = (text: string) => text.replaceAll('&amp;', '&').replaceAll('&#38;', '&').replaceAll('&quot;', '"');
const idsOf = (html: string) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1] ?? '')));
const cache = new Map<string, Set<string>>();

function fileFor(pathname: string): string | undefined {
  const path = join(DIST, decodeURIComponent(pathname));
  if (existsSync(path) && statSync(path).isFile()) return path;
  // Pages need their trailing slash. Without it GitHub Pages adds a redirect.
  return pathname.endsWith('/') && existsSync(join(path, 'index.html')) ? join(path, 'index.html') : undefined;
}

for (const page of pages) {
  const name = relative(DIST, page);
  const html = readFileSync(page, 'utf8');
  if (html.startsWith('<!doctype html><title>Redirecting to: ')) continue; // a redirect, not a page
  const add = (message: string) => problems.push(`${name}: ${message}`);

  if ((html.match(/<h1[ >]/g) ?? []).length !== 1) add('needs exactly one h1');
  if (!/<title>[^<]+<\/title>/.test(html)) add('has no title');
  if (!/<meta name="description" content="[^"]{20,}/.test(html)) add('has no useful description');
  if (!/http-equiv="content-security-policy"/i.test(html)) add('has no Content Security Policy');
  if (/<[a-z][^>]*\sstyle="/.test(html)) add('has an inline style, which the security policy blocks');
  if (/<script(?![^>]*\b(?:src|type="application\/ld\+json"))[^>]*>/.test(html)) add('has an inline script');
  if (html.length > MAX_KB.page * 1024) add(`is larger than ${MAX_KB.page} KB`);

  const ids = idsOf(html);
  const links = [...html.matchAll(/<[^>]+\s(?:href|src)="([^"]+)"/g)].map((m) => decode(m[1] ?? ''));
  for (const link of new Set(links)) {
    if (!link.startsWith('/') && !link.startsWith('#')) continue;
    const { pathname, hash } = new URL(link, 'https://site.invalid');
    const id = decodeURIComponent(hash.slice(1));
    if (link.startsWith('#')) {
      if (id && !ids.has(id)) add(`no heading for ${link}`);
      continue;
    }
    const target = fileFor(pathname);
    if (!target) add(`broken link ${link}`);
    else if (id) {
      if (!cache.has(target)) cache.set(target, idsOf(readFileSync(target, 'utf8')));
      if (!cache.get(target)?.has(id)) add(`no heading for ${link}`);
    }
  }
}

/** The site is anonymous: nothing in it may point to a person. */
const blocklist = blocklistFrom(
  `${existsSync('.privacy-blocklist') ? readFileSync('.privacy-blocklist', 'utf8') : ''}\n${process.env.PRIVACY_BLOCKLIST ?? ''}`,
);
for (const file of globSync(`${DIST}/**/*.{html,xml,json,txt,js}`)) {
  const text = readFileSync(file, 'utf8').toLowerCase();
  const add = (message: string) => problems.push(`${relative(DIST, file)}: ${message}`);
  if (/linkedin\.com\/in\//.test(text)) add('contains a LinkedIn profile address');
  if (/mailto:(?!security@oxbyte\.blog)/.test(text)) add('contains a private email address');
  if (blocklist.some((word) => text.includes(word))) add('contains a word from the privacy blocklist');
}

/** Everything a reader's browser could download, before compression. */
for (const [kind, extension] of [
  ['scripts', 'js'],
  ['styles', 'css'],
] as const) {
  const kb = globSync(`${DIST}/_astro/*.${extension}`).reduce((sum, file) => sum + statSync(file).size, 0) / 1024;
  if (kb > MAX_KB[kind]) problems.push(`${kind} total ${Math.round(kb)} KB, the budget is ${MAX_KB[kind]} KB`);
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) found.`);
  process.exit(1);
}
console.log(`${pages.length} pages checked, no problems.`);
