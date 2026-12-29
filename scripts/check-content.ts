/**
 * Checks every writeup before it can be published:
 * Markdown mistakes, unused images, leaked secrets, private details.
 *
 * Put words that must never be published (employer, clients, real names) in
 * .privacy-blocklist, one per line. That file is ignored by git. In CI the same
 * list comes from the PRIVACY_BLOCKLIST secret.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { imagesIn } from './lib/images.ts';
import { blocklistFrom, lintWriteup } from './lib/lint-writeup.ts';

const ROOT = 'content/writeups';
const localList = existsSync('.privacy-blocklist') ? readFileSync('.privacy-blocklist', 'utf8') : '';
const blocklist = blocklistFrom(`${localList}\n${process.env.PRIVACY_BLOCKLIST ?? ''}`);
const problems: string[] = [];

const folders = readdirSync(ROOT, { withFileTypes: true }).filter((entry) => entry.isDirectory());
for (const { name } of folders) {
  const folder = join(ROOT, name);
  const file = join(folder, 'index.md');
  if (!existsSync(file)) {
    problems.push(`${folder}: no index.md`);
    continue;
  }
  const source = readFileSync(file, 'utf8');
  for (const { line, message } of lintWriteup(source, blocklist)) problems.push(`${file}:${line}: ${message}`);

  const used = imagesIn(source);
  for (const image of readdirSync(folder).filter((entry) => entry !== 'index.md')) {
    const path = join(folder, image);
    if (!used.has(image)) problems.push(`${path}: not used in the writeup, delete it`);
    if (!/\.(webp|png|jpe?g|avif|gif)$/i.test(image)) continue;
    const { exif, xmp, comments } = await sharp(path).metadata();
    if (exif || xmp || comments?.length) problems.push(`${path}: contains hidden metadata, run: npm run images`);
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) found.`);
  process.exit(1);
}
console.log(`${folders.length} writeups checked, no problems.`);
