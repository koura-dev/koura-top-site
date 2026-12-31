import { test, expect } from '@playwright/test'

const routes = [
  '/ar/',
  '/ar/web-development/',
  '/ar/mobile-apps/',
  '/ar/custom-software/',
  '/ar/gym-management-app/',
  '/ar/ui-ux-design/',
  '/ar/maintenance-support/',
  '/ar/educational-platform/',
  '/ar/qoura/',
  '/ar/founder/',
  '/ar/blog/',
  '/ar/blog/custom-software-egypt/',
  '/ar/blog/gym-management-software/',
  '/ar/blog/website-cost-egypt/',
  '/ar/privacy/',
  '/ar/terms/',
  '/ar/services/',
  '/ar/work/',
  '/ar/about/',
  '/ar/contact/',
  '/en/',
  '/en/services/',
  '/en/work/',
  '/en/about/',
  '/en/contact/',
]

test.describe('prerendered Arabic routes', () => {
  for (const route of routes) {
    test(`${route} renders title and RTL content`, async ({ page, request }) => {
      const response = await request.get(route)
      expect(response.ok()).toBeTruthy()
      const html = await response.text()
      expect(html).toContain('dir="rtl"')
      expect(html).toContain('<title>')
      expect(html).toContain('application/ld+json')

      await page.setViewportSize({ width: 1366, height: 900 })
      await page.goto(route)
      await expect(page.locator('html')).toHaveAttribute('dir', route.startsWith('/en/') ? 'ltr' : 'rtl')
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.locator('body')).not.toContainText('Get started')
    })
  }
})

test('responsive public shell has no horizontal overflow', async ({ page }) => {
  for (const width of [360, 768, 1366, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/ar/')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  }
})

test('mobile navigation opens and closes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/ar/')
  const menuButton = page.getByRole('button', { name: 'فتح القائمة' })
  await menuButton.click()
  await expect(page.getByRole('button', { name: 'إغلاق القائمة' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'فتح القائمة' })).toBeVisible()
})

test('inquiry form validates required fields', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/ar/contact/')
  await page.getByRole('button', { name: 'أرسل تفاصيل المشروع' }).click()
  await expect(page.getByRole('alert')).toContainText('اكتب اسمك')
})

test('admin route renders login or setup UI', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/admin/')
  await expect(page.getByRole('heading', { name: /تسجيل الدخول|إعداد حساب الأدمن/ })).toBeVisible()
})

test('PWA manifest and service worker are available', async ({ request }) => {
  expect((await request.get('/manifest-ar.webmanifest')).ok()).toBeTruthy()
  expect((await request.get('/sw.js')).ok()).toBeTruthy()
})

test('admin login and logout use the existing API contracts', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ json: { dbBound: true, needsSetup: false } }))
  await page.route('**/api/auth/me', (route) => route.fulfill({ json: { authenticated: false, needsSetup: false, user: null } }))
  await page.route('**/api/auth/login', (route) => route.fulfill({
    json: { ok: true, user: { name: 'مدير تجريبي', email: 'test@example.com', role: 'owner' } },
  }))
  await page.route('**/api/auth/logout', (route) => route.fulfill({ json: { ok: true } }))
  await page.route('**/api/admin/overview', (route) => route.fulfill({
    json: { stats: { totalInquiries: 0, newInquiries: 0, publishedPosts: 0, draftPosts: 0 }, recentInquiries: [], recentLogs: [] },
  }))

  await page.goto('/admin/')
  await page.getByLabel('البريد الإلكتروني').fill('test@example.com')
  await page.getByLabel('كلمة المرور').fill('test-password')
  await page.getByRole('button', { name: 'دخول' }).click()
  await expect(page.getByRole('heading', { name: 'نظرة عامة' })).toBeVisible()
  await page.getByRole('button', { name: 'تسجيل الخروج' }).click()
  await expect(page.getByRole('heading', { name: 'تسجيل الدخول' })).toBeVisible()
})

test('admin inquiries and posts screens map to existing endpoints', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ json: { dbBound: true, needsSetup: false } }))
  await page.route('**/api/auth/me', (route) => route.fulfill({
    json: { authenticated: true, needsSetup: false, user: { name: 'مدير تجريبي', email: 'test@example.com' } },
  }))
  await page.route('**/api/admin/overview', (route) => route.fulfill({
    json: { stats: { totalInquiries: 1, newInquiries: 1, publishedPosts: 1, draftPosts: 0 }, recentInquiries: [], recentLogs: [] },
  }))
  await page.route('**/api/admin/inquiries**', (route) => route.fulfill({
    json: { inquiries: [{ id: 1, name: 'عميل تجريبي', whatsapp: '+201000000000', project_type: 'موقع إلكتروني', project_size: 'متوسط', languages: 'العربية فقط', status: 'new', details: 'تفاصيل تجريبية', created_at: '2026-12-31' }] },
  }))
  await page.route('**/api/admin/posts', (route) => route.fulfill({
    json: { posts: [{ id: 1, slug: 'test-post', title_ar: 'مقال تجريبي', excerpt_ar: 'ملخص تجريبي', status: 'published', published_at: '2026-12-31' }] },
  }))
  await page.route('**/api/admin/settings', (route) => route.fulfill({
    json: { settings: { whatsapp: '201145237482', phone_display: '+20 114 523 7482', email: 'test@example.com', location_ar: 'محافظة الشرقية', announcement_ar: '', show_starting_prices: 'false' } },
  }))

  await page.goto('/admin/')
  await page.getByRole('button', { name: 'طلبات العملاء' }).click()
  await expect(page.getByText('عميل تجريبي')).toBeVisible()
  await page.getByRole('button', { name: 'مقالات المدونة' }).click()
  await expect(page.getByText('مقال تجريبي')).toBeVisible()
  await page.getByRole('button', { name: 'إعدادات الموقع' }).click()
  await expect(page.getByRole('heading', { name: 'إعدادات الموقع' })).toBeVisible()
})
