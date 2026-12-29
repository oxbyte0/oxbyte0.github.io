/** Turn new screenshots into small WebP files without hidden metadata, and update the links. */
import { readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { newNames, relink } from './lib/images.ts';

const ROOT = 'content/writeups';
for (const { name } of readdirSync(ROOT, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  const folder = join(ROOT, name);
  const file = join(folder, 'index.md');
  const images = readdirSync(folder).filter((entry) => /\.(png|jpe?g|webp)$/i.test(entry));

  const todo: string[] = [];
  for (const image of images) {
    const { exif, xmp } = await sharp(join(folder, image)).metadata();
    if (!image.endsWith('.webp') || exif || xmp) todo.push(image);
  }
  if (todo.length === 0) continue;

  const names = newNames(
    todo,
    images.filter((image) => !todo.includes(image)),
  );
  // Write every new file first. Originals go only when all of them, and the links, are safe on disk.
  for (const [from, to] of names) {
    await sharp(join(folder, from))
      .webp({ nearLossless: true, quality: 60, effort: 6 })
      .toFile(join(folder, `.${to}.tmp`));
  }
  writeFileSync(file, relink(readFileSync(file, 'utf8'), names));
  for (const [from, to] of names) {
    renameSync(join(folder, `.${to}.tmp`), join(folder, to));
    if (from !== to) unlinkSync(join(folder, from));
    console.log(`${join(folder, from)} → ${to}`);
  }
}
