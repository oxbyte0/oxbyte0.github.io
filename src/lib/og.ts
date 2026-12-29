import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { SITE } from '../site.ts';

// Satori reads TrueType only, so the card has its own copies of the site font.
const font = (name: string) => readFile(join(process.cwd(), 'src/assets/fonts', name));
const fonts = Promise.all([font('card-regular.ttf'), font('card-heavy.ttf')]);

interface Box {
  type: 'div';
  props: { style: Record<string, unknown>; children: string | Box | Box[] };
}
const box = (style: Record<string, unknown>, children: Box['props']['children']): Box => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

/** A 1200×630 preview image, shown when a page is shared on social media or chat. */
export async function socialCard(title: string, detail: string): Promise<Uint8Array<ArrayBuffer>> {
  const [regular, bold] = await fonts;
  const svg = await satori(
    box(
      {
        boxSizing: 'border-box',
        width: 1200,
        height: 630,
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 72px 64px',
        background: '#2d0b10',
        color: '#f3dfda',
        fontSize: 40,
      },
      [
        box({ fontWeight: 700 }, SITE.title),
        box({ flexDirection: 'column', width: 1056 }, [
          box({ fontSize: title.length > 10 ? 124 : 176, fontWeight: 700, letterSpacing: -6, lineHeight: 1.1 }, title),
          box({ marginTop: 20, lineHeight: 1.35 }, detail),
        ]),
      ],
    ) as Parameters<typeof satori>[0],
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Mona Sans', data: regular, weight: 400 },
        { name: 'Mona Sans', data: bold, weight: 700 },
      ],
    },
  );
  return new Uint8Array(await sharp(Buffer.from(svg)).png({ palette: true, compressionLevel: 9 }).toBuffer());
}
