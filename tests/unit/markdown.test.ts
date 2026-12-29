import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { callouts } from '../../src/markdown/callouts.ts';
import { codeBlocks } from '../../src/markdown/code-blocks.ts';

// biome-ignore-start lint/suspicious/noTemplateCurlyInString: payloads under test look like templates
const render = async (markdown: string) => {
  const result = await Promise.resolve(markdownToHtml(markdown, { hastPlugins: [codeBlocks, callouts] }));
  return result.html;
};

describe('code blocks', () => {
  it('shows the title and highlights with classes only', async () => {
    const html = await render('```bash title="scan.sh"\nif true; then echo "hi"; fi\n```');
    expect(html).toContain('<span>scan.sh</span>');
    expect(html).toContain('class="token');
    expect(html).not.toContain('style=');
  });
  it('escapes payloads instead of running them', async () => {
    for (const lang of ['', 'html', 'not-a-language']) {
      const html = await render(`\`\`\`${lang}\n<img src=x onerror=alert(1)>\n\`\`\``);
      expect(html).not.toContain('<img');
    }
  });
  it('leaves template syntax in payloads untouched', async () => {
    expect(await render('```\n{{7*7}} {% raw %} ${x}\n```')).toContain('{{7*7}} {% raw %} ${x}');
  });
  it('folds long output only', async () => {
    expect(await render(`\`\`\`\n${'line\n'.repeat(60)}\`\`\``)).toContain('Show all 60 lines');
    expect(await render('```\nline\n```')).not.toContain('unfold-btn');
  });
});

describe('callouts', () => {
  it('turns a marked quote into a callout and keeps its formatting', async () => {
    const html = await render('> [!WARNING]\n> Uses `root` access.');
    expect(html).toContain('class="callout callout-warning"');
    expect(html).toContain('<p class="callout-title">Warning</p>');
    expect(html).toContain('<code>root</code>');
    expect(html).not.toContain('[!WARNING]');
  });
  it('leaves ordinary quotes alone', async () => expect(await render('> Just a quote')).not.toContain('callout'));
});
// biome-ignore-end lint/suspicious/noTemplateCurlyInString: end of payloads
