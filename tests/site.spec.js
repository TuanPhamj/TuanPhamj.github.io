// Quality gates for the static portfolio: accessibility (axe, WCAG 2.0/2.1 A + AA),
// SEO metadata (canonical, Open Graph, JSON-LD, robots/sitemap) and keyboard basics.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function openPage(page, lang) {
  await page.addInitScript((l) => localStorage.setItem('pat_portfolio_lang', l), lang);
  await page.goto('/index.html', { waitUntil: 'load' });
  // Reveal animations are disabled by reducedMotion; mark items visible for a full-page scan.
  await page.evaluate(() =>
    document
      .querySelectorAll('.reveal-item, [data-reveal-group] *')
      .forEach((el) => el.classList.add('is-visible', 'is-revealed'))
  );
}

for (const lang of ['vi', 'en']) {
  test(`axe: no WCAG 2.1 AA violations (${lang})`, async ({ page }) => {
    await openPage(page, lang);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`);
    expect(summary, 'axe violations').toEqual([]);
  });
}

test('SEO metadata is present and well-formed', async ({ page }) => {
  await openPage(page, 'vi');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://tuanphamj.github.io/');
  const desc = await page.locator('meta[name="description"]').getAttribute('content');
  expect(desc.length).toBeGreaterThanOrEqual(50);
  expect(desc.length).toBeLessThanOrEqual(160);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /avatar\.jpg$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary');

  const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(jsonLd);
  expect(data['@type']).toBe('Person');
  expect(data.name).toBe('Phạm Anh Tuấn');
  expect(JSON.stringify(data)).not.toMatch(/\+84|972\s?693/); // no phone number in structured data
});

test('language toggle keeps meta description and og:locale in sync', async ({ page }) => {
  await openPage(page, 'vi');
  await page.locator('#lang-btn-en').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'en_US');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Pham Anh Tuan/);
});

test('robots.txt and sitemap.xml are served', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap: https://tuanphamj.github.io/sitemap.xml');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain('<loc>https://tuanphamj.github.io/</loc>');
});

test('skip link is the first focusable element and reaches main content', async ({ page }) => {
  await openPage(page, 'vi');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main-content$/);
});

test('project modal opens and closes with Escape', async ({ page }) => {
  await openPage(page, 'vi');
  await page.locator('.project-open').first().click();
  const modal = page.locator('#project-modal');
  await expect(modal).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
});

test.describe('3D tilt (pointer devices, motion allowed)', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('project card tilts toward the pointer and returns flat on leave', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'pointer tilt is only enabled for fine pointers');
    await openPage(page, 'vi');
    const card = page.locator('.project-card').first();
    await card.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(400);
    const box = await card.boundingBox();
    // Upper-left quarter of the card: expect tilt x > 0 (top tips away) and tilt y < 0 (left side turns back)
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.3);
    await page.mouse.move(box.x + box.width * 0.22, box.y + box.height * 0.32);
    await expect(card).toHaveClass(/is-tilting/);
    const tiltX = parseFloat(await card.evaluate((el) => el.style.getPropertyValue('--tilt-x')));
    const tiltY = parseFloat(await card.evaluate((el) => el.style.getPropertyValue('--tilt-y')));
    expect(tiltX).toBeGreaterThan(0);
    expect(tiltY).toBeLessThan(0);
    expect(await card.evaluate((el) => getComputedStyle(el).transform)).not.toBe('none');

    await page.mouse.move(0, 0);
    await expect(card).not.toHaveClass(/is-tilting/);
    // At rest the transform is perspective-only (rotation 0deg), so check the tilt variables instead
    expect(await card.evaluate((el) => el.style.getPropertyValue('--tilt-x'))).toBe('0deg');
    expect(await card.evaluate((el) => el.style.getPropertyValue('--tilt-y'))).toBe('0deg');
  });
});

test.describe('scroll-linked 3D (motion allowed)', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('section title tilts with its position and levels off at viewport centre', async ({ page }) => {
    await openPage(page, 'vi');
    const title = page.locator('#projects-title');
    const readRx = () => title.evaluate((el) => parseFloat(el.style.getPropertyValue('--scroll-rx')));
    // Title starts below the fold: positive tilt (p clamped to +1, max 10deg)
    await expect.poll(readRx).toBeGreaterThan(5);
    await title.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    // Centred: near-flat (under 2deg; the sticky header and taller mobile titles shift the centre slightly)
    await expect.poll(async () => Math.abs(await readRx())).toBeLessThan(2);
  });
});

test.describe('design rules (DESIGN.md)', () => {
  // Rendered text below 11px, ignoring visually hidden elements
  const tinyText = (page) =>
    page.evaluate(() => {
      const found = new Set();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const el = walker.currentNode.parentElement;
        const box = el.getBoundingClientRect();
        if (!walker.currentNode.data.trim() || box.width <= 1 || box.height <= 1) continue;
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size < 11) found.add(`${el.className || el.tagName}: ${size}px`);
      }
      return [...found];
    });

  test('no text is smaller than 11px, on the page or in any project modal', async ({ page }) => {
    await openPage(page, 'vi');
    expect(await tinyText(page)).toEqual([]);
    const buttons = page.locator('.project-open');
    for (let i = 0; i < (await buttons.count()); i += 1) {
      await buttons.nth(i).click();
      await expect(page.locator('#project-modal')).toBeVisible();
      expect(await tinyText(page), `modal ${i + 1}`).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(page.locator('#project-modal')).toBeHidden();
    }
  });

  test('touch controls are at least 44px', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'touch sizes apply to coarse pointers');
    await openPage(page, 'vi');
    for (const selector of ['.brand', '.mobile-menu-btn', '.cert-all', '.back-to-top']) {
      const box = await page.locator(selector).first().boundingBox();
      expect(box.width, `${selector} width`).toBeGreaterThanOrEqual(44);
      expect(box.height, `${selector} height`).toBeGreaterThanOrEqual(44);
    }
  });

  for (const width of [320, 390, 768, 1280]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openPage(page, 'en');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
