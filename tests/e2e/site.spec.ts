import { expect, test } from '@playwright/test';

const PAGES = ['/', '/archive/', '/VariaType/', '/Sorcery/', '/profile/', '/privacy/', '/404.html'];

for (const path of PAGES) {
  test(`${path} loads without errors and fits the screen`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.goto(path, { waitUntil: 'networkidle' });

    await expect(page.locator('h1')).toHaveCount(1);
    const top = await page.locator('main h1').evaluate((h1) => h1.getBoundingClientRect().top);
    expect(top, 'space above the title').toBeLessThan(220);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'sideways scroll').toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('pages do not jump while loading', async ({ page }) => {
  for (const path of ['/', '/archive/', '/Sorcery/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const shift = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[]) total += entry.value;
          }).observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => resolve(total), 200);
        }),
    );
    expect(shift, path).toBeLessThan(0.1);
  }
});

test('the site fonts load', async ({ page }) => {
  await page.goto('/VariaType/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((font) => font.status === 'loaded')
      .map((font) => font.family.replaceAll('"', ''));
  });
  // Astro adds a suffix to each family name.
  for (const family of ['Mona Sans', 'Commit Mono']) {
    expect(
      loaded.some((name) => name.startsWith(family)),
      family,
    ).toBe(true);
  }
});

test('the theme changes and survives a reload', async ({ page }) => {
  await page.goto('/');
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const before = await background();
  await page.locator('#themeToggle').click();
  await expect.poll(background).not.toBe(before);
  const after = await background();
  await page.reload();
  expect(await background()).toBe(after);
});

test.describe('name index', () => {
  test('shows every machine, heavier when harder', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('.names a').count()).toBeGreaterThan(30);
    const weight = (level: string) =>
      page
        .locator(`.names .name-${level}`)
        .first()
        .evaluate((name) => Number(getComputedStyle(name).fontWeight));
    const weights = await Promise.all(['easy', 'medium', 'hard', 'insane'].map(weight));
    expect(weights).toEqual([...weights].sort((a, b) => a - b));
    expect(new Set(weights).size).toBe(4);
  });

  test('picking a group dims the rest, without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, ...(baseURL ? { baseURL } : {}) });
    const page = await context.newPage();
    await page.goto('/');
    await page.getByRole('radio', { name: 'Windows' }).check();
    await expect(page.locator('.names li.is-linux').first()).toHaveCSS('opacity', '0.16');
    await expect(page.locator('.names li.is-windows').first()).toHaveCSS('opacity', '1');
    await context.close();
  });

  test('opening a name carries it into the writeup', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      addEventListener('pageswap', (event) => {
        const named = [...document.querySelectorAll<HTMLElement>('[data-name]')].filter(
          (n) => n.style.viewTransitionName,
        );
        sessionStorage.setItem('carried', event.viewTransition ? named.map((n) => n.dataset.name).join() : 'none');
      });
    });
    await page.locator('.names a', { hasText: 'Sorcery' }).click();
    await expect(page).toHaveURL(/\/Sorcery\/$/);
    expect(await page.evaluate(() => sessionStorage.getItem('carried'))).toBe('Sorcery');
  });
});

test.describe('search', () => {
  for (const key of ['/', 'Control+k']) {
    test(`${key} opens it on a fresh page`, async ({ page }) => {
      await page.goto('/');
      await page.keyboard.press(key);
      await expect(page.locator('#searchInput')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.locator('#searchDialog')).toBeHidden();
    });
  }

  test('the button works from the keyboard', async ({ page }) => {
    await page.goto('/');
    await page.locator('.topbar [data-open-search]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#searchDialog')).toBeVisible();
  });

  test('finds text inside a writeup and Enter opens the section', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await page.locator('#searchInput').fill('strace docker login');
    await expect(page.locator('#searchResults li').first()).toContainText('Sorcery');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/Sorcery\/(#.+)?$/);
  });

  test('matches system and difficulty words', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await page.locator('#searchInput').fill('insane linux');
    await expect(page.locator('#searchResults li').first()).toContainText('Sorcery');
  });

  test('says so when nothing matches', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await page.locator('#searchInput').fill('zzzzqqqxx');
    await expect(page.locator('#searchStatus')).toContainText('No writeup matches');
  });
});

test.describe('archive', () => {
  const visible = '.entry:visible';

  test('filters combine, update the address and restore from it', async ({ page }) => {
    await page.goto('/archive/');
    const all = await page.locator(visible).count();
    const pick = async (group: string, name: RegExp) => {
      if (
        !(await page
          .locator('.rail-more')
          .getAttribute('open')
          .then((open) => open !== null))
      )
        await page.getByText('Filters', { exact: true }).click();
      await page.getByRole('group', { name: group }).getByRole('radio', { name }).check();
    };
    await pick('System', /^Windows/);
    await pick('Technique', /^MSSQL/);
    await expect(page).toHaveURL(/os=windows&tag=mssql/);
    await expect.poll(() => page.locator(visible).count()).toBeLessThan(all);
    const some = await page.locator(visible).count();
    expect(some).toBeGreaterThan(0);
    await page.reload();
    await expect(page.locator(visible)).toHaveCount(some);
    await page.getByRole('searchbox', { name: 'Name or summary' }).fill('nothing-has-this');
    await expect(page.locator('#archiveEmpty')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.locator(visible)).toHaveCount(all);
  });

  test('sorts by difficulty and remembers it in the address', async ({ page }) => {
    await page.goto('/archive/');
    await page.getByRole('radio', { name: 'Hardest' }).check();
    await expect(page.locator('.entry').first()).toHaveAttribute('data-difficulty', 'insane');
    await expect(page).toHaveURL(/sort=hardest/);
  });

  test('links from the previous site still filter', async ({ page }) => {
    await page.goto('/archive/?os=linux&diff=insane');
    await expect(page.locator('#archiveCount')).toContainText(' of ');
    await expect(page.locator('input[name="difficulty"][value="insane"]')).toBeChecked();
  });
});

test('the profile backs every skill with writeups and names no one', async ({ page, request }) => {
  await page.goto('/profile/');
  await expect(page.locator('h1')).toHaveText('oxbyte');
  for (const claim of await page.locator('.claims:not(.plain) dd').all())
    expect(await claim.getByRole('link').count()).toBeGreaterThan(0);
  expect((await page.content()).toLowerCase()).not.toContain('linkedin.com');
  expect((await request.get('/resume.json')).status()).toBe(404);
});

test('the contact button opens LinkedIn in a new tab', async ({ page, context }) => {
  await context.route('https://www.linkedin.com/**', (route) => route.fulfill({ body: 'ok' }));
  await page.goto('/profile/');
  const [tab] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('button', { name: /LinkedIn/ }).click(),
  ]);
  await tab.waitForURL('https://www.linkedin.com/**');
});

test('the old about page leads to the profile', async ({ page }) => {
  await page.goto('/about/');
  await expect(page).toHaveURL(/\/profile\/$/);
});

test('the home page leads with featured writeups', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Selected writeups' }).locator('.row')).toHaveCount(3);
});

test.describe('writeup', () => {
  test('Report a mistake opens an issue about this page', async ({ page }) => {
    await page.goto('/Sorcery/');
    const href = await page.getByRole('link', { name: 'Report a mistake' }).getAttribute('href');
    expect(new URL(href ?? '').searchParams.get('body')).toContain('https://oxbyte.blog/Sorcery/');
  });

  test('Copy works from the keyboard and leaves the block alone', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/Sorcery/');
    const block = page.locator('.code').first();
    await block.locator('.copy-btn').focus();
    await page.keyboard.press('Enter');
    await expect(block.locator('.copy-btn')).toHaveText('Copied');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain('22/tcp');
    expect(text).not.toContain('Copy');
  });

  test('long output unfolds and folds', async ({ page }) => {
    await page.goto('/Sorcery/');
    const button = page.locator('.unfold-btn').first();
    const label = await button.innerText();
    await button.click();
    await expect(button).toHaveText('Show less');
    await button.click();
    await expect(button).toHaveText(label);
  });

  test('screenshots open full size from the keyboard and close', async ({ page }) => {
    await page.goto('/Sorcery/');
    await page.locator('.post-body img').first().focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.lightbox img')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.lightbox')).toBeHidden();
  });

  test('contents links land on their section', async ({ page, isMobile }) => {
    await page.goto('/Sorcery/');
    if (isMobile) await page.locator('.inline-toc summary').click();
    const link = page.locator(isMobile ? '.inline-toc a' : '.side-toc a').nth(4);
    const id = decodeURIComponent((await link.getAttribute('href'))?.slice(1) ?? '');
    await link.click();
    await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
  });
});

test('everything readable works without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, ...(baseURL ? { baseURL } : {}) });
  const page = await context.newPage();
  await page.goto('/archive/');
  expect(await page.locator('.entry:visible').count()).toBeGreaterThan(30);
  await page.goto('/Sorcery/');
  await expect(page.locator('.copy-btn').first()).toBeHidden();
  await context.close();
});

test('returning visitors lose the old service worker and its cache', async ({ page }) => {
  await page.goto('/profile/');
  await page.evaluate(async () => {
    await (await caches.open('oxbyte-old')).put('/stale', new Response('stale'));
    await navigator.serviceWorker.register('/sw.js');
  });
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).length)).toBe(0);
});

test('rapid sorting raises no errors, and campaign tags stay in the address', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/archive/?utm_source=cv');
  for (const name of ['Hardest', 'Longest', 'Name', 'Newest', 'Hardest'])
    await page.getByRole('radio', { name }).check();
  await expect(page).toHaveURL(/utm_source=cv&sort=hardest/);
  expect(errors).toEqual([]);
});
