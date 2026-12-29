/**
 * Start a writeup:  npm run new -- "Machine Name"
 * Fills in what HackTheBox knows about the machine. Without a connection it
 * creates the same file with blanks to fill in.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { type Machine, slugify, template } from './lib/template.ts';

const API = 'https://www.hackthebox.com/api/v4/search/fetch';
const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('Usage: npm run new -- "Machine Name"');
  process.exit(1);
}

const slug = slugify(title);
const folder = join('content/writeups', slug);
if (existsSync(folder)) {
  console.error(`${folder} already exists.`);
  process.exit(1);
}

async function lookUp(name: string): Promise<Machine> {
  const url = `${API}?query=${encodeURIComponent(name)}&tags[]=machine`;
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`HackTheBox answered ${response.status}`);
  const { machines = [] } = (await response.json()) as { machines?: Record<string, unknown>[] };
  const found = machines.find((m) => String(m.name ?? m.value ?? '').toLowerCase() === name.toLowerCase());
  if (!found) throw new Error('no machine with that exact name');
  const authors = (found.machine_authors ?? found.authors ?? []) as { name?: string }[];
  return {
    os: found.os ? String(found.os).toLowerCase() : undefined,
    difficulty: found.difficultyText ? String(found.difficultyText).toLowerCase() : undefined,
    released: found.release ? String(found.release).slice(0, 10) : undefined,
    creators: authors.flatMap((author) => (author.name ? [author.name] : [])),
    avatar: found.avatar ? String(found.avatar) : undefined,
  };
}

const machine = await lookUp(title).catch((error: Error): Machine => {
  console.warn(`Couldn't fetch machine details (${error.message}). Fill them in by hand.`);
  return {};
});

mkdirSync(folder, { recursive: true });
let hasAvatar = false;
if (machine.avatar) {
  try {
    const response = await fetch(machine.avatar, { signal: AbortSignal.timeout(8000) });
    await sharp(await response.arrayBuffer())
      .resize(192, 192)
      .webp({ quality: 82 })
      .toFile(join(folder, 'avatar.webp'));
    hasAvatar = true;
  } catch {
    console.warn("Couldn't download the avatar. The page will show a letter instead.");
  }
}
writeFileSync(join(folder, 'index.md'), template(title, machine, new Date(), hasAvatar));
console.log(`Created ${folder}/index.md\nPreview it with: npm run dev  →  http://localhost:4321/${slug}/`);
