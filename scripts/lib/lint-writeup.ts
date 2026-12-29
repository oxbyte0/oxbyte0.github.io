export interface Problem {
  line: number;
  message: string;
}

const SECRETS: [string, RegExp][] = [
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{60,})\b/],
  ['Anthropic API key', /\bsk-ant-[\w-]{20,}/],
  ['OpenAI API key', /\bsk-(?:proj-)?[A-Za-z0-9]{32,}\b/],
  ['Google API key', /\bAIza[\w-]{35}\b/],
  ['Slack token', /\bxox[abpr]-[\w-]{10,}/],
];

/** Expected 10.x addresses: HackTheBox VPN and targets, k3s defaults, and the common 10.0.0.x lab range. */
const LAB = /^10\.(?:10|129|42|43|0\.0)\./;
const TEN_NET = /(?<![\d.])10(?:\.\d{1,3}){3}(?![\d.])/g;

export function blocklistFrom(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim().toLowerCase())
    .filter((line) => line && !line.startsWith('#'));
}

/** Find problems in one Markdown writeup. Line numbers start at 1. */
export function lintWriteup(source: string, blocklist: string[] = []): Problem[] {
  const problems: Problem[] = [];
  let fence: { mark: string; line: number } | undefined;

  for (const [index, text] of source.split('\n').entries()) {
    const line = index + 1;
    const add = (message: string) => problems.push({ line, message });

    const mark = text.match(/^[ \t>]*(`{3,}|~{3,})(.*)$/);
    if (mark?.[1]) {
      if (!fence) fence = { mark: mark[1], line };
      else if (mark[1].startsWith(fence.mark) && !mark[2]?.trim()) fence = undefined;
    } else if (!fence) {
      if (/^# /.test(text)) add('starts with "# ". The title is the only top-level heading, use "## "');
      if (/!\[\s*\]\(/.test(text)) add('image has no description, write one between the brackets');
      if (/!\[[^\]]*\]\(https?:/.test(text)) add('image is loaded from another site, save it in this folder');
    }

    for (const [name, pattern] of SECRETS) if (pattern.test(text)) add(`looks like a real ${name}`);
    for (const [address] of text.matchAll(TEN_NET)) {
      if (!LAB.test(address)) add(`${address} is not a usual lab address. Is this a real network?`);
    }
    const lower = text.toLowerCase();
    // Don't print the word: CI logs on a public repository are public too.
    if (blocklist.some((word) => lower.includes(word))) add('contains a word from the privacy blocklist');
  }
  if (fence) problems.push({ line: fence.line, message: 'code block is never closed' });
  return problems;
}
