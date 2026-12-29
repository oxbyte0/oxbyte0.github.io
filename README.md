# oxbyte.blog

Source of [oxbyte.blog](https://oxbyte.blog): HackTheBox writeups.
A static site built with [Astro](https://astro.build) and hosted for free on GitHub Pages.

## Start

You need Node 22.23.4 or newer.

```bash
npm install
npm run dev        # http://localhost:4321, updates as you type
```

Search works in the finished build only: `npm run build && npm run preview`.

## Write

```bash
npm run new -- "Machine Name"
```

This creates `content/writeups/Machine-Name/index.md` with the details HackTheBox has for the machine. Write in that file and put screenshots next to it. When it's ready, delete the `draft: true` line and push to `main`.

[docs/WRITING.md](docs/WRITING.md) covers front matter, screenshots, code blocks and callouts.

## Where things are

```
content/writeups/<Name>/   one folder per writeup: text and its images
src/site.ts                site name, links, menu
src/profile.ts             everything on the profile page
src/content.config.ts      which front matter fields a writeup may have
src/pages/                 one file per page or feed
src/layouts/, components/  page structure
src/styles/tokens.css      every colour, size and font
src/scripts/               what runs in the browser
src/markdown/              code blocks and callouts
public/                    copied to the site as is
scripts/                   commands for writing and checking
tests/                     unit tests and browser tests
```

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the parts fit and why.

## Commands

| Command                 | What it does                                      |
| ----------------------- | ------------------------------------------------- |
| `npm run new -- "Name"` | Start a writeup                                   |
| `npm run images`        | Shrink new screenshots and remove hidden metadata |
| `npm run check`         | Every check except the browser tests              |
| `npm run test:e2e`      | Browser and accessibility tests, after a build    |
| `npm run format`        | Fix code style                                    |

## Publish

A push to `main` runs every check and then deploys. If a check fails, the live site stays as it was. Pull requests run the same checks without deploying.

Optional settings, under Settings → Secrets and variables → Actions:

| Name                | Type     | Purpose                                                                 |
| ------------------- | -------- | ----------------------------------------------------------------------- |
| `GOATCOUNTER`       | Variable | GoatCounter code. Turns on analytics                                    |
| `PRIVACY_BLOCKLIST` | Secret   | Words that must never be published (name, employer, city), one per line |

**This repository is public, including drafts and deleted files in its history.** Keep unfinished work and anything about a real engagement in `private/`, which git ignores.
