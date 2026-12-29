export const FACETS = ['os', 'difficulty', 'tag'] as const;
export type Facet = (typeof FACETS)[number];
export type Selection = Record<Facet, string> & { q: string };

/** What the archive knows about one writeup. */
export interface Item {
  os: string;
  difficulty: string;
  tag: string[];
  text: string;
}

const has = (item: Item, facet: Facet, value: string) =>
  facet === 'tag' ? item.tag.includes(value) : item[facet] === value;

export function matches(item: Item, chosen: Selection, ignore?: Facet): boolean {
  const terms = chosen.q.toLowerCase().split(/\s+/).filter(Boolean);
  return (
    terms.every((term) => item.text.includes(term)) &&
    FACETS.every((facet) => facet === ignore || !chosen[facet] || has(item, facet, chosen[facet]))
  );
}

/** How many writeups each option would show, given everything else that's chosen. */
export function countFor(items: Item[], chosen: Selection, facet: Facet, value: string): number {
  return items.filter((item) => matches(item, chosen, facet) && (!value || has(item, facet, value))).length;
}
