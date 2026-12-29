import type { ElementContent } from 'hast';
import { defineHastPlugin } from 'satteri';

const MARKER = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/;

/** GitHub-style callouts: a quote whose first line is [!NOTE], [!TIP], [!WARNING]… */
export const callouts = defineHastPlugin({
  name: 'callouts',
  element: {
    filter: ['blockquote'],
    visit(node, ctx) {
      const first = node.children.find((child) => child.type === 'element');
      if (first?.type !== 'element' || first.tagName !== 'p') return;
      const text = first.children[0];
      const kind = text?.type === 'text' ? text.value.match(MARKER)?.[1] : undefined;
      if (text?.type !== 'text' || !kind) return;

      const paragraph = [{ type: 'text', value: text.value.replace(MARKER, '') }, ...first.children.slice(1)];
      const title: ElementContent = {
        type: 'element',
        tagName: 'p',
        properties: { className: ['callout-title'] },
        children: [{ type: 'text', value: kind.charAt(0) + kind.slice(1).toLowerCase() }],
      };
      ctx.setProperty(node, 'className', ['callout', `callout-${kind.toLowerCase()}`]);
      ctx.replaceNode(first, [title, { ...first, children: paragraph as ElementContent[] }]);
    },
  },
});
