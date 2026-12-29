# Writing

Each writeup is a folder in `content/writeups/`. The folder name is the address: `Cat/` becomes `oxbyte.blog/Cat/`. Renaming a folder breaks existing links to it.

## Front matter

```yaml
---
title: "Cat"
summary: "One line for lists and link previews, 160 characters at most."
description: "The whole attack path in a few sentences. Folded at the top of the page."
date: 2026-01-31 # publication date, sets the order
updated: 2026-02-10 # optional
released: 2025-02-01 # optional, when the machine came out
os: linux # linux, windows, freebsd, other
difficulty: medium # easy, medium, hard, insane
creators: ["FisMatHack"]
tags: [xss, sql-injection] # techniques, lowercase with hyphens
avatar: ./avatar.webp # optional, a letter is shown without it
featured: true # optional, lists it under Start here on the home page
draft: true # visible in npm run dev only
---
```

A mistake here stops the build and names the file and field.

Reuse existing tags where you can, so that readers can filter by them. The archive page lists them all. To change how a tag is displayed, edit `src/lib/taxonomy.ts`.

## Text

Start sections at `##`. The title is already the top heading.

Screenshots go in the same folder. Describe what they show, for readers who can't see them:

```markdown
![Login page with an error message](./login.png)
```

Run `npm run images` before you commit. It converts screenshots to WebP, removes hidden metadata and updates the links.

Code blocks take a language and an optional title. Blocks over 30 lines start folded.

````markdown
```bash title="scan.sh"
nmap -sCV 10.10.11.53
```
````

Callouts can be `NOTE`, `TIP`, `IMPORTANT`, `WARNING` or `CAUTION`:

```markdown
> [!NOTE]
> This only works while the service is restarting.
```

Payloads such as `{{7*7}}` need no escaping.

## Before you publish

`npm run check:content` looks for missing descriptions, unused images, real-looking secrets, unusual internal addresses and blocked words. It runs before every commit and again on GitHub.

Create a file named `.privacy-blocklist` with one word per line: your employer, clients, colleagues. Git ignores it, and a commit that contains one of those words is refused.

Checks can't read screenshots, so look at each one yourself:

- Is the terminal transparent? Desktop files and wallpaper show through.
- Are other tabs, bookmarks or notifications visible?
- Is the machine retired? HackTheBox doesn't allow writeups of active machines.

## Profile

Edit `src/profile.ts`. Each skill lists the writeups that share its tags, so a new writeup with the right tags appears there by itself.

## Privacy

The site is published as oxbyte. Don't add a real name, employer, city, school, private email or another account name anywhere, commit messages included. The build fails if a page contains a LinkedIn profile address, a private email address, or a word from the privacy blocklist.

Put your own words in `.privacy-blocklist`, one per line, and the same list in the `PRIVACY_BLOCKLIST` secret on GitHub. The file is never committed.
