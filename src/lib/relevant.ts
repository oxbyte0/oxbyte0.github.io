const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/**
 * When nothing matches, Pagefind falls back to shorter and shorter pieces of the
 * query, so one CVE number can return pages about another. Accept a result only
 * if a highlighted word shares most of a typed word, or all of it when the word
 * contains a number.
 */
export function isRelevant(query: string, highlighted: string[]): boolean {
  const terms = query.split(/\s+/).map(plain).filter(Boolean);
  const words = highlighted.map(plain);
  return terms.some((term) => {
    const needed = /\d/.test(term) ? term : term.slice(0, Math.ceil(term.length * 0.6));
    return words.some((word) => word.includes(needed));
  });
}
