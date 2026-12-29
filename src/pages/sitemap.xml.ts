import { isoDate } from '../lib/text.ts';
import { getWriteups, urlOf } from '../lib/writeups.ts';
import { NAV, SITE } from '../site.ts';

export async function GET(): Promise<Response> {
  const writeups = await getWriteups();
  const pages = ['/', ...NAV.map((link) => link.href), '/privacy/'].map(
    (path) => `<url><loc>${SITE.url}${path}</loc></url>`,
  );
  const posts = writeups.map(
    (w) => `<url><loc>${SITE.url}${urlOf(w)}</loc><lastmod>${isoDate(w.data.updated ?? w.data.date)}</lastmod></url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages, ...posts].join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
