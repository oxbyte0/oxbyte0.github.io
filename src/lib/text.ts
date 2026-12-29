const FENCE = /^([ \t>]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[`~]*[ \t]*$/gm;
const count = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Prose at 200 words a minute. Terminal output is skimmed, so it counts for a fifth. */
export function readingTime(markdown: string): number {
  const prose = markdown.replace(FENCE, ' ');
  const code = count(markdown) - count(prose);
  return Math.max(1, Math.ceil((count(prose) + code / 5) / 200));
}

/** Cut at a word boundary. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[\s,.;:]+$/, '')}…`;
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeXml = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c] as string);

/** JSON that is safe inside a <script> element. */
export const jsonForHtml = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c');

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (date: Date) => DAY.format(date);
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
