import { expect, test } from 'vitest';
import { countFor, type Item, matches } from '../../src/lib/facets.ts';

const none = { q: '', os: '', difficulty: '', tag: '' };
const items: Item[] = [
  { os: 'linux', difficulty: 'easy', tag: ['xss', 'sudo'], text: 'cat web' },
  { os: 'windows', difficulty: 'hard', tag: ['mssql'], text: 'darkzero forest' },
  { os: 'windows', difficulty: 'easy', tag: ['mssql'], text: 'eighteen web' },
];

test('filters combine', () => {
  expect(items.filter((i) => matches(i, { ...none, os: 'windows', difficulty: 'easy' }))).toEqual([items[2]]);
  expect(items.filter((i) => matches(i, { ...none, q: 'WEB cat' }))).toEqual([items[0]]);
});

test('counts ignore the choice in their own group only', () => {
  const chosen = { ...none, os: 'windows', difficulty: 'hard' };
  expect(countFor(items, chosen, 'difficulty', 'easy')).toBe(1);
  expect(countFor(items, chosen, 'os', 'linux')).toBe(0);
  expect(countFor(items, chosen, 'tag', 'xss')).toBe(0);
});
