import { describe, expect, it } from 'vitest';
import { isRelevant } from '../../src/lib/relevant.ts';
import { label } from '../../src/lib/taxonomy.ts';
import { escapeXml, jsonForHtml, readingTime, truncate } from '../../src/lib/text.ts';

describe('readingTime', () => {
  it('is at least one minute', () => expect(readingTime('short')).toBe(1));
  it('reads 200 words of prose a minute', () => expect(readingTime('word '.repeat(1000))).toBe(5));
  it('counts terminal output for a fifth', () => {
    const block = `\`\`\`\n${'word '.repeat(1000)}\n\`\`\``;
    expect(readingTime(block)).toBeLessThanOrEqual(2);
  });
});

describe('truncate', () => {
  it('leaves short text alone', () => expect(truncate('short', 10)).toBe('short'));
  it('cuts at a word and stays within the limit', () => {
    const result = truncate('one two three four five', 12);
    expect(result).toBe('one two…');
    expect(result.length).toBeLessThanOrEqual(12);
  });
});

describe('escaping', () => {
  it('escapes XML', () =>
    expect(escapeXml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'));
  it('cannot close a script element', () => expect(jsonForHtml('</script>')).not.toContain('</script>'));
});

describe('label', () => {
  it('knows acronyms', () => expect(label('xss')).toBe('XSS'));
  it('capitalises everything else', () => expect(label('password-cracking')).toBe('Password cracking'));
});

describe('isRelevant', () => {
  it('accepts exact and related words', () => {
    expect(isRelevant('docker', ['Docker'])).toBe(true);
    expect(isRelevant('kerberoasting', ['kerberoast'])).toBe(true);
    expect(isRelevant('cve-2025-27591', ['CVE-2025-27591'])).toBe(true);
  });
  it('rejects leftovers of a query that matched nothing', () => {
    expect(isRelevant('zzzzqqqxx', ['z'])).toBe(false);
    expect(isRelevant('zzzzqqqxx', [])).toBe(false);
    expect(isRelevant('CVE-2025-27591', ['CVE-2025-66034'])).toBe(false);
  });
});
