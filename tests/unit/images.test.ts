import { expect, test } from 'vitest';
import { imagesIn, newNames, relink } from '../../scripts/lib/images.ts';

test('two images never get the same name', () => {
  const names = newNames(['shot.png', 'shot.jpg', 'Снимок.png', 'Экран.png'], ['image.webp']);
  expect([...names.values()]).toEqual(['shot.webp', 'shot-2.webp', 'image-2.webp', 'image-3.webp']);
});

test('an image being cleaned keeps its own name', () => {
  expect(newNames(['01.webp', '01.png'], []).get('01.webp')).toBe('01.webp');
  expect(newNames(['01.webp', '01.png'], []).get('01.png')).toBe('01-2.webp');
});

test('links follow their own file only', () => {
  const names = newNames(['Image 1.png', 'My Image 1.png', 'shot (2).png'], []);
  const source = [
    '![a](<Image 1.png>)',
    '![b](My%20Image%201.png)',
    '![c](Image 1.png "Title")',
    '![d](./shot (2).png)',
    '`Image 1.png` in text',
  ];
  expect(relink(source.join('\n'), names).split('\n')).toEqual([
    '![a](image-1.webp)',
    '![b](my-image-1.webp)',
    '![c](image-1.webp "Title")',
    '![d](shot-2.webp)',
    '`Image 1.png` in text',
  ]);
});

test('finds the images a writeup uses, not names that contain them', () => {
  const used = imagesIn('---\navatar: ./avatar.webp\n---\n![x](11.webp)');
  expect(used.has('avatar.webp')).toBe(true);
  expect(used.has('11.webp')).toBe(true);
  expect(used.has('1.webp')).toBe(false);
});
