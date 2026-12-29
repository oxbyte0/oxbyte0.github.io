# Architecture

```
content/writeups ──► schema check ──► Markdown to HTML ──► pages ──► dist/ ──► GitHub Pages
                     content.config   src/markdown        src/pages   │
                                                                      └► Pagefind builds the search index
```

There is no server and no database. Everything is prepared at build time, and the site works without JavaScript, apart from search, filters and buttons.

## Decisions

**Astro.** One toolchain for templates, content, images and TypeScript. Pages ship no framework code.

**One folder per writeup.** Text and images move, rename and delete together. Front matter is checked against a strict schema, so a typo can't publish a broken page.

**Pagefind for search.** It indexes the full text, including commands, and the browser fetches only the pieces a query needs. The index lives on the same site, so no one else sees what readers search for. `src/lib/relevant.ts` drops the weak matches it returns when nothing really fits.

**Prism instead of Shiki for code.** Shiki writes inline styles, which would force `'unsafe-inline'` into the security policy. Prism uses class names, coloured in `src/styles/code.css`.

**A strict Content Security Policy.** It's set in `astro.config.ts` and written as a `<meta>` tag, because GitHub Pages can't send custom headers. Scripts and styles must be files from this site, or inline styles that Astro has hashed. `npm run check:site` fails if an inline one appears.

**Names carry the difficulty.** Mona Sans has weight and width axes, so each machine's name is drawn heavier and wider the harder the machine is. The four settings are the `.name-*` rules in `src/styles/components.css`. It's the one loud idea, and everything around it stays quiet.

**One colour.** Oxblood paper with pale ink, or the reverse. Every shade lives in `src/styles/tokens.css`, defined once for both themes with `light-dark()`. Contrast and motion follow the reader's system settings.

**The browser does the moving parts.** Opening a name carries it into the next page with cross-document view transitions, started from `public/theme.js`. The group picker on the home page is radio buttons and `:has()`, and reading progress is a scroll-driven animation. Browsers without these features show the same pages without the motion.

**Astro's fonts, prefetch and CSP features.** Fonts are files in `src/assets/fonts`, preloaded with size-matched fallbacks. Pages are fetched when a link is pointed at.

**Email is handled by a service.** Storing subscribers needs a server and carries legal duties. Setting `newsletter` in `src/site.ts` shows a plain form that posts to Buttondown, which keeps the list, and allows that one address in the security policy.

**`public/sw.js` removes itself.** The previous site installed a service worker. Without this file, returning visitors could keep seeing old pages. Delete it after December 2027.

## Pipeline

`.github/workflows/site.yml` checks, builds, tests in a real browser and deploys. Only the deploy job may publish, and it runs no project code. Actions are pinned to exact commits, and Dependabot proposes updates a week after release. `security.yml` checks dependencies and the workflows themselves every Monday.

`overrides` in `package.json` moves three packages used by Astro's SVG optimizer to versions without known vulnerabilities. Remove the block when `npm audit` is clean without it.

## Tests

| Where                      | What                                                                                     |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| `tests/unit`               | Text helpers, Markdown plugins, content checks                                           |
| `scripts/check-content.ts` | Writeups: mistakes, secrets, private details                                             |
| `scripts/check-site.ts`    | The build: links, anchors, page basics, security policy, size budgets                    |
| `tests/e2e`                | Desktop and mobile: search, filters, menu, copy, theme, and accessibility in both themes |
