import { runHighlighterWithAstro } from '@astrojs/prism/dist/highlighter';
import { defineHastPlugin } from 'satteri';
import { escapeXml } from '../lib/text.ts';

const ALIASES: Record<string, string> = {
  console: 'bash',
  cs: 'csharp',
  html: 'markup',
  js: 'javascript',
  ldap: 'text',
  ps1: 'powershell',
  sh: 'bash',
  url: 'text',
  xml: 'markup',
};
/** Longer blocks start folded behind a "Show all" button. */
const FOLD_ABOVE = 30;
const PLAIN = new Set(['', 'text', 'txt', 'plaintext']);

/**
 * ```bash title="exploit.sh" → a framed block with a label and coloured code.
 * Colours are classes, so they work under a strict Content Security Policy.
 */
export const codeBlocks = defineHastPlugin({
  name: 'code-blocks',
  element: {
    filter: ['pre'],
    async visit(node, ctx) {
      const code = node.children.find((c) => c.type === 'element' && c.tagName === 'code');
      if (code?.type !== 'element') return;

      const data = (code.data ?? {}) as { lang?: string | null; meta?: string | null };
      const className = code.properties.className;
      const fromClass = Array.isArray(className)
        ? className.map(String).find((name) => name.startsWith('language-'))
        : undefined;
      const lang = (data.lang ?? fromClass?.slice('language-'.length) ?? '').toLowerCase();
      const title = data.meta?.match(/title="([^"]*)"/)?.[1];
      const source = ctx.textContent(code).replace(/\n$/, '');

      const grammar = ALIASES[lang] ?? lang;
      const html = PLAIN.has(grammar) ? escapeXml(source) : (await runHighlighterWithAstro(grammar, source)).html;
      const caption = title ?? (PLAIN.has(lang) ? '' : lang);

      const lines = source.split('\n').length;
      const long = lines > FOLD_ABOVE;

      return {
        type: 'raw',
        value: [
          `<div class="code${long ? ' code-long' : ''}">`,
          `<div class="code-head" data-pagefind-ignore><span>${escapeXml(caption)}</span>`,
          '<button type="button" class="copy-btn" aria-label="Copy code">Copy</button></div>',
          // Focusable, so keyboard users can scroll long lines sideways.
          `<pre tabindex="0" data-pagefind-weight="0.3"><code>${html}\n</code></pre>`,
          long
            ? `<button type="button" class="unfold-btn" aria-expanded="false" data-pagefind-ignore>Show all ${lines} lines</button>`
            : '',
          '</div>',
        ].join(''),
      };
    },
  },
});
