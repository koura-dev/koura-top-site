import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Every page file in the repo, as a URL path such as /en/custom-software/. */
function pageFiles() {
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'tests' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'index.html') {
        out.push('/' + path.relative(ROOT, path.dirname(full)).split(path.sep).join('/') + '/');
      }
    }
  };
  walk(ROOT);
  return out.sort();
}

const htmlOf = (url) => fs.readFileSync(path.join(ROOT, url, 'index.html'), 'utf8');

const PAGES = pageFiles();
const BURGER_PAGES = PAGES.filter((u) => htmlOf(u).includes('class="burger"'));
const HERO_PAGES = PAGES.filter((u) => htmlOf(u).includes('class="hero"'));

// The six service pages the overflow bug was reported on, in both languages.
const SERVICE_PAGES = [
  'custom-software',
  'gym-management-app',
  'maintenance-support',
  'mobile-apps',
  'qoura',
  'web-development',
];
const OVERFLOW_PAGES = [
  ...SERVICE_PAGES.map((s) => `/en/${s}/`),
  ...SERVICE_PAGES.map((s) => `/ar/${s}/`),
];

const VIEWPORTS = [
  { name: '360px phone', width: 360, height: 800 },
  { name: '1366px laptop', width: 1366, height: 900 },
];

/** Anything that sticks out past the viewport, ignoring the off-canvas skip link. */
async function measureOverflow(page) {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const offenders = [];
    for (const el of document.querySelectorAll('body *')) {
      if (el.classList.contains('skip')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > vw + 0.5 || r.left < -0.5) {
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className || '').slice(0, 60),
          left: Math.round(r.left),
          right: Math.round(r.right),
        });
      }
    }
    return {
      innerWidth: vw,
      scrollWidth: document.documentElement.scrollWidth,
      offenders: offenders.slice(0, 5),
      offenderCount: offenders.length,
    };
  });
}

/** The hero heading's line boxes, plus the copy column and the K mark boxes. */
async function measureHero(page) {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => {
    const h1 = document.querySelector('.hero h1');
    if (!h1) return null;
    const mark = document.querySelector('.hero .mark');
    const col = h1.parentElement.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(h1);
    const lines = [...range.getClientRects()].map((l) => ({
      left: l.left, right: l.right, top: l.top, bottom: l.bottom,
    }));
    const m = mark ? mark.getBoundingClientRect() : null;
    return {
      fontSize: parseFloat(getComputedStyle(h1).fontSize),
      column: { left: col.left, right: col.right },
      lines,
      mark: m ? { left: m.left, right: m.right, top: m.top, bottom: m.bottom } : null,
    };
  });
}

test.describe('main.js is loaded on every page with a burger', () => {
  for (const url of BURGER_PAGES) {
    test(`${url} references main.js`, () => {
      expect(htmlOf(url)).toMatch(/<script src="\/assets\/js\/main\.js\?v=\d+" defer><\/script>/);
    });
  }
});

test.describe('burger menu opens and closes at 360px', () => {
  for (const url of BURGER_PAGES) {
    test(`${url} burger toggles the drawer`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(url);

      const burger = page.locator('.burger');
      const drawer = page.locator('.drawer');

      await expect(burger).toBeVisible();
      await expect(burger).toHaveAttribute('aria-expanded', 'false');
      await expect(drawer).toBeHidden();

      await burger.click();
      await expect(burger).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('body')).toHaveClass(/menu-open/);
      await expect(drawer).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(burger).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('body')).not.toHaveClass(/menu-open/);
      await expect(drawer).toBeHidden();
    });
  }
});

test.describe('no horizontal overflow on the service pages', () => {
  for (const viewport of VIEWPORTS) {
    for (const url of OVERFLOW_PAGES) {
      test(`${url} at ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(url);
        const m = await measureOverflow(page);
        expect(m.offenders, `elements past the viewport: ${JSON.stringify(m.offenders)}`).toEqual([]);
        expect(m.scrollWidth).toBeLessThanOrEqual(m.innerWidth);
      });
    }
  }
});

test.describe('hero heading stays in its column and clear of the K mark', () => {
  for (const url of HERO_PAGES) {
    test(`${url} at 360px and 1366px`, async ({ page }) => {
      for (const viewport of VIEWPORTS) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(url);
        const m = await measureHero(page);
        if (!m) continue;

        const outside = m.lines.filter((l) => l.right > m.column.right + 1 || l.left < m.column.left - 1);
        expect(outside, `heading lines outside the column at ${viewport.name}: ${JSON.stringify(outside)}`).toEqual([]);

        if (m.mark) {
          const collide = m.lines.filter((l) => (
            l.right > m.mark.left + 1 && l.left < m.mark.right - 1 &&
            l.bottom > m.mark.top + 1 && l.top < m.mark.bottom - 1
          ));
          expect(collide, `heading over the K mark at ${viewport.name}: ${JSON.stringify(collide)}`).toEqual([]);
        }
      }
    });
  }
});

test.describe('admin panel layout on phone and desktop', () => {
  for (const viewport of VIEWPORTS) {
    test(`/admin/ renders cleanly with no overflow at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/admin/');
      await expect(page.locator('#login-form')).toBeVisible();
      await expect(page.locator('#auth-screen')).toBeVisible();
      const m = await measureOverflow(page);
      expect(m.offenders, `elements past the viewport: ${JSON.stringify(m.offenders)}`).toEqual([]);
      expect(m.scrollWidth).toBeLessThanOrEqual(m.innerWidth);
    });
  }
});

test.describe('header buttons alignment and heights', () => {
  for (const url of ['/ar/', '/en/']) {
    test(`${url} desktop header controls share equal height and center line`, async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      const metrics = await page.evaluate(() => {
        const els = ['.head-tel', '.lang', '.head-cta']
          .map((sel) => document.querySelector(sel))
          .filter(Boolean)
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { cls: el.className, height: Math.round(r.height), midY: Math.round(r.top + r.height / 2) };
          });
        return els;
      });
      expect(metrics.length).toBe(3);
      for (const m of metrics) {
        expect(Math.abs(m.height - metrics[0].height)).toBeLessThanOrEqual(1);
        expect(Math.abs(m.midY - metrics[0].midY)).toBeLessThanOrEqual(2);
      }
    });

    test(`${url} phone header groups lang and burger together cleanly`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      const m = await page.evaluate(() => {
        const brand = document.querySelector('.brand').getBoundingClientRect();
        const lang = document.querySelector('.lang').getBoundingClientRect();
        const burger = document.querySelector('.burger').getBoundingClientRect();
        const gapBetween = Math.min(Math.abs(lang.left - burger.right), Math.abs(burger.left - lang.right));
        const gapFromBrand = Math.min(Math.abs(lang.left - brand.right), Math.abs(brand.left - lang.right));
        return {
          langH: Math.round(lang.height),
          burgerH: Math.round(burger.height),
          gapBetween: Math.round(gapBetween),
          gapFromBrand: Math.round(gapFromBrand),
        };
      });
      expect(Math.abs(m.langH - m.burgerH)).toBeLessThanOrEqual(1);
      expect(m.gapBetween).toBeLessThanOrEqual(16);
      expect(m.gapFromBrand).toBeGreaterThan(40);

      // Drawer CTA button keeps button height and clean font size.
      await page.locator('.burger').click();
      const drawerBtn = await page.evaluate(() => {
        const btn = document.querySelector('.drawer .btn');
        const cs = getComputedStyle(btn);
        return { height: Math.round(btn.getBoundingClientRect().height), fontSize: parseFloat(cs.fontSize) };
      });
      expect(drawerBtn.height).toBeGreaterThanOrEqual(48);
      expect(drawerBtn.fontSize).toBeLessThanOrEqual(16);
    });
  }
});
