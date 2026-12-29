import { escapeXml as x } from '../lib/text.ts';
import { getWriteups, urlOf } from '../lib/writeups.ts';
import { SITE } from '../site.ts';

const ENTRIES = 20;

export async function GET(): Promise<Response> {
  const writeups = (await getWriteups()).slice(0, ENTRIES);
  const updated = (w: (typeof writeups)[number]) => (w.data.updated ?? w.data.date).toISOString();
  const newest = writeups.map(updated).sort().at(-1) ?? new Date(0).toISOString();

  const entries = writeups.map(
    (w) => `  <entry>
    <title>${x(w.data.title)}</title>
    <link href="${SITE.url}${urlOf(w)}"/>
    <id>${SITE.url}/${w.id}</id>
    <published>${w.data.date.toISOString()}</published>
    <updated>${updated(w)}</updated>
    <summary>${x(w.data.summary)}</summary>
${w.data.tags.map((tag) => `    <category term="${x(tag)}"/>\n`).join('')}  </entry>`,
  );

  return new Response(
    `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <title>${x(SITE.title)}</title>
  <subtitle>${x(SITE.description)}</subtitle>
  <link href="${SITE.url}/feed.xml" rel="self" type="application/atom+xml"/>
  <link href="${SITE.url}/"/>
  <id>${SITE.url}/feed.xml</id>
  <updated>${newest}</updated>
  <author><name>${x(SITE.author)}</name></author>
${entries.join('\n')}
</feed>
`,
    { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } },
  );
}
