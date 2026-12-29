import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig, fontProviders } from 'astro/config';
import { callouts } from './src/markdown/callouts.ts';
import { codeBlocks } from './src/markdown/code-blocks.ts';
import { SITE } from './src/site.ts';

const goatcounter = process.env.PUBLIC_GOATCOUNTER;
const stats = goatcounter ? [`https://${goatcounter}.goatcounter.com`] : [];
const newsletter: string = SITE.newsletter;

export default defineConfig({
  redirects: { '/about': '/profile/' },
  site: SITE.url,
  trailingSlash: 'always',
  cacheDir: './.astro/cache', // resized screenshots, reused between builds
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  image: { layout: 'constrained', responsiveStyles: false },
  // Fetch a page when a link is pointed at, so opening it feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Mona Sans',
      cssVariable: '--font-sans',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/mona-sans.woff2'], weight: '200 900', style: 'normal', stretch: '75% 125%' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Commit Mono',
      cssVariable: '--font-mono',
      fallbacks: ['Menlo', 'Consolas', 'monospace'],
      options: { variants: [{ src: ['./src/assets/fonts/commit-mono.woff2'], weight: '200 700', style: 'normal' }] },
    },
  ],
  security: {
    // Astro adds a hash for each inline style it writes. Nothing else inline may run.
    csp: {
      directives: [
        "default-src 'self'",
        `img-src ${["'self'", 'data:', ...stats].join(' ')}`,
        `connect-src ${["'self'", ...stats].join(' ')}`,
        "font-src 'self'",
        "object-src 'none'",
        "frame-src 'none'",
        "base-uri 'none'",
        `form-action 'self'${newsletter ? ' https://buttondown.com' : ''}`,
        'upgrade-insecure-requests',
      ],
      // wasm-unsafe-eval lets the search engine run. It does not allow eval().
      scriptDirective: { resources: ["'self'", "'wasm-unsafe-eval'"] },
      styleDirective: { resources: ["'self'"] },
    },
  },
  markdown: {
    syntaxHighlight: false, // codeBlocks does it, with classes instead of inline styles
    processor: satteri({
      hastPlugins: [codeBlocks, callouts],
      features: { smartPunctuation: false }, // would turn --flags into dashes
    }),
  },
});
