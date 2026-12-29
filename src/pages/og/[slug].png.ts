import type { APIRoute, GetStaticPaths } from 'astro';
import { socialCard } from '../../lib/og.ts';
import { label } from '../../lib/taxonomy.ts';
import { getWriteups } from '../../lib/writeups.ts';
import { SITE } from '../../site.ts';

export const getStaticPaths = (async () => {
  const cards = (await getWriteups()).map(({ id, data }) => ({
    params: { slug: id },
    props: {
      title: data.title,
      detail: [data.difficulty && label(data.difficulty), data.os && label(data.os), 'HackTheBox writeup']
        .filter(Boolean)
        .join(', '),
    },
  }));
  return [{ params: { slug: 'default' }, props: { title: SITE.title, detail: SITE.tagline } }, ...cards];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(await socialCard(props.title, props.detail), { headers: { 'Content-Type': 'image/png' } });
