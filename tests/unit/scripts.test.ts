import { describe, expect, it } from 'vitest';
import { blocklistFrom, lintWriteup } from '../../scripts/lib/lint-writeup.ts';
import { slugify, template } from '../../scripts/lib/template.ts';

const messages = (source: string, words: string[] = []) =>
  lintWriteup(source, words)
    .map((p) => p.message)
    .join('\n');

describe('lintWriteup', () => {
  it('accepts normal lab content', () =>
    expect(messages('## Scan\n```\n# nmap 10.10.11.73\n```\n![Login page](./01.webp)\n10.129.1.2')).toBe(''));
  it('reports the line of a real-looking network', () => {
    expect(lintWriteup('ok\nhost 10.3.7.25')).toEqual([{ line: 2, message: expect.stringContaining('10.3.7.25') }]);
  });
  it('finds secrets, even in code', () => {
    const key = `AKIA${'A1B2C3D4E5F6G7H8'}`;
    expect(messages(`\`\`\`\n${key}\n\`\`\``)).toContain('AWS access key');
  });
  it('finds blocked words in any case without printing them', () => {
    const found = messages('Report for AcmeCorp', blocklistFrom('# clients\nacmecorp\n\n'));
    expect(found).toContain('privacy blocklist');
    expect(found.toLowerCase()).not.toContain('acmecorp');
  });
  it('finds Markdown mistakes', () => {
    expect(messages('# Title')).toContain('top-level heading');
    expect(messages('![](./01.webp)')).toContain('no description');
    expect(messages('![x](https://example.com/a.png)')).toContain('another site');
    expect(messages('```\nnever closed')).toContain('never closed');
  });
});

describe('new writeup', () => {
  it('makes a URL-safe folder name', () => expect(slugify(' ../Two Million! ')).toBe('Two-Million'));
  it('starts as a draft and passes its own checks', () => {
    const file = template('Cat "2"', { os: 'windows', creators: ['a'] }, new Date('2026-01-02'));
    expect(file).toContain('title: "Cat \\"2\\""');
    expect(file).toContain('date: 2026-01-02');
    expect(file).toContain('draft: true');
    expect(messages(file)).toBe('');
  });
});
