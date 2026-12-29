import { parse } from 'node:path';

/** An image in Markdown or HTML, or the avatar line. Allows <angle brackets>, spaces and one level of (brackets). */
const LINK =
  /(!\[[^\]]*\]\()(?:<([^>\n]*)>|((?:[^()\n]|\([^()\n]*\))*))(?=\))|(<img\b[^>]*?\bsrc=")([^"]*)|^(avatar:\s*["']?)([^"'\n]+)/gm;

function parts(destination: string): { name: string; title: string } {
  const [, path = '', title = ''] = destination.match(/^(.*?)(\s+"[^"]*")?$/) ?? [];
  let name = path.trim().replace(/^\.\//, '');
  try {
    name = decodeURI(name);
  } catch {
    // A stray % sign: the name is already plain text.
  }
  return { name, title };
}

/** The image files a writeup shows. */
export function imagesIn(source: string): Set<string> {
  return new Set([...source.matchAll(LINK)].map((m) => parts(m[2] ?? m[3] ?? m[5] ?? m[7] ?? '').name));
}

/** Point every image at its new name. Text that only mentions a file stays as it is. */
export function relink(source: string, names: Map<string, string>): string {
  return source.replace(LINK, (whole, md, angle, plain, html, src, avatar, file) => {
    const { name, title } = parts(angle ?? plain ?? src ?? file);
    const to = names.get(name);
    if (!to) return whole;
    return avatar ? `${avatar}./${to}` : `${md ?? html}${to}${title}`;
  });
}

/**
 * "Pasted image 2026.png" → "pasted-image-2026.webp". Two files never get the
 * same name, whatever their extension or alphabet. `kept` are names already in use.
 */
export function newNames(images: string[], kept: string[]): Map<string, string> {
  const taken = new Set(kept.map((name) => name.toLowerCase()));
  const names = new Map<string, string>();
  for (const image of images) {
    const slug =
      parse(image)
        .name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'image';
    const free = (name: string) => name === image || !(taken.has(name) || images.some((i) => i.toLowerCase() === name));
    let to = `${slug}.webp`;
    for (let n = 2; !free(to); n += 1) to = `${slug}-${n}.webp`;
    taken.add(to);
    names.set(image, to);
  }
  return names;
}
