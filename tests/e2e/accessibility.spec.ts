import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** WCAG 2.2 AA on every kind of page, in both themes. */
for (const colorScheme of ['dark', 'light'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

    for (const path of ['/', '/archive/', '/HackNet/', '/Sorcery/', '/profile/', '/404.html']) {
      test(`${path} has no accessibility violations`, async ({ page }) => {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
      });
    }

    test('search results have no accessibility violations', async ({ page }) => {
      await page.goto('/');
      await page.keyboard.press('/');
      await page.locator('#searchInput').fill('docker');
      await expect(page.locator('#searchResults li').first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).include('#searchDialog').analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  });
}
