import { type CollectionEntry, getCollection } from 'astro:content';

export type Writeup = CollectionEntry<'writeups'>;

/** Published writeups, newest first. Drafts show up in `npm run dev` only. */
export async function getWriteups(): Promise<Writeup[]> {
  const all = await getCollection('writeups', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export const urlOf = (writeup: Writeup) => `/${writeup.id}/`;

/** The closest matches by shared techniques, then system and difficulty. */
export function related(current: Writeup, all: Writeup[], limit = 3): Writeup[] {
  const score = ({ data }: Writeup) =>
    data.tags.filter((tag) => current.data.tags.includes(tag)).length * 3 +
    Number(data.os === current.data.os) * 2 +
    Number(data.difficulty === current.data.difficulty);
  return all
    .filter((w) => w.id !== current.id)
    .map((writeup) => ({ writeup, score: score(writeup) }))
    .filter((r) => r.score > 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.writeup);
}

/** [value, how many writeups have it], most common first. */
export function tally(values: (string | undefined)[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const value of values) if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
