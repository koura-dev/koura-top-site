// Cloudflare Pages Worker: redirects, crawler headers, public content API, and D1-backed Admin API.
const OLD = {
  '/': '/ar/',
  '/ar': '/ar/',
  '/privacy': '/ar/privacy/',
  '/privacy-ar': '/ar/privacy/',
  '/terms': '/ar/terms/',
  '/terms-ar': '/ar/terms/',
};

const TYPES = {
  '/llms.txt': 'text/plain; charset=utf-8',
  '/robots.txt': 'text/plain; charset=utf-8',
  '/sitemap.xml': 'application/xml; charset=utf-8',
};

const SESSION_COOKIE = 'koura_session';
const SESSION_DAYS = 7;
const PBKDF2_ITERATIONS = 100000;
const ALLOWED_STATUSES = new Set(['new', 'contacted', 'won', 'archived']);
const ALLOWED_PUBLISH_STATUSES = new Set(['draft', 'published']);

// A published post needs a rebuild to become a real page and a sitemap entry,
// so the admin triggers the Pages deploy hook after it changes a post.
function triggerRebuild(env, ctx, reason) {
  const hook = env && env.DEPLOY_HOOK_URL;
  if (!hook) return;
  const call = fetch(hook, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ source: 'koura-admin', reason, at: new Date().toISOString() }),
  }).catch(() => {});
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(call);
}

// IndexNow tells Bing and Yandex a URL changed, so he never has to open a console.
// Google does not take part in IndexNow; it finds pages through the sitemap.
const INDEXNOW_KEY = 'koura7f3a9c2d4b6e8f10';

function pingIndexNow(env, ctx, urls) {
  const list = (urls || []).filter(Boolean);
  if (!list.length) return;
  const call = fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: 'koura.top',
      key: INDEXNOW_KEY,
      keyLocation: `https://koura.top/${INDEXNOW_KEY}.txt`,
      urlList: list,
    }),
  }).catch(() => {});
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(call);
}

// Outbound mail. The provider key lives in the Pages secrets, so the same address
// the site sends from is the one the reset link comes from.
async function sendMail(env, { to, subject, text }) {
  // Cloudflare's Email Sending binding, if this project ever moves off Pages:
  // Pages rejects a send_email binding at build time, so on Pages this branch
  // never runs and Resend is the live path.
  if (env && env.EMAIL && typeof env.EMAIL.send === 'function') {
    try {
      await env.EMAIL.send({
        from: 'KOURA <info@koura.top>',
        to: [to],
        subject,
        text,
      });
      return { sent: true, via: 'cloudflare' };
    } catch (error) {
      return { sent: false, via: 'cloudflare', reason: String(error && error.message || error).slice(0, 120) };
    }
  }
  const key = env && env.RESEND_API_KEY;
  // He asked for this exact sender on everything the site sends.
  const from = 'KOURA <info@koura.top>';
  if (!key) return { sent: false, reason: 'no-mail-provider' };
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    return { sent: res.ok, status: res.status };
  } catch {
    return { sent: false, reason: 'request-failed' };
  }
}

function json(data, status = 200, extraHeaders = {}) {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-robots-tag': 'noindex, nofollow',
    ...extraHeaders,
  });
  return new Response(JSON.stringify(data), { status, headers });
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return bytesToHex(new Uint8Array(digest));
}

async function hashPassword(password, saltHex) {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    key,
    256
  );
  return { hash: bytesToHex(new Uint8Array(bits)), salt: bytesToHex(salt) };
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function sessionCookieHeader(token, maxAgeSeconds, requestUrl) {
  const secure = requestUrl.protocol === 'https:' ? '; Secure' : '';
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure}`;
}

async function readJsonBody(request) {
  try {
    const body = await request.json();
    return body && typeof body === 'object' ? body : null;
  } catch {
    return null;
  }
}

function cleanStr(val, maxLen = 500) {
  return String(val ?? '').trim().slice(0, maxLen);
}

function cleanUrl(val, maxLen = 400) {
  const s = cleanStr(val, maxLen);
  if (!s) return '';
  if (s.startsWith('/') || /^https?:\/\//i.test(s)) return s;
  return '';
}

function slugify(input) {
  return cleanStr(input, 120)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function getAdminUserCount(db) {
  const row = await db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').first();
  return Number(row?.cnt || 0);
}

// Which tab each admin API path belongs to. The owner always has all of them.
const ADMIN_SCOPES = [
  ['/api/admin/users', 'accounts'],
  ['/api/admin/password', 'password'],
  ['/api/admin/uploads', 'media'],
  ['/api/admin/posts', 'posts'],
  ['/api/admin/pages', 'pages'],
  ['/api/admin/ads', 'ads'],
  ['/api/admin/seo', 'seo'],
  ['/api/admin/projects', 'projects'],
  ['/api/admin/inquiries', 'inquiries'],
  ['/api/admin/settings', 'settings'],
  ['/api/admin/overview', 'overview'],
];

function parsePermissions(raw) {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function scopeFor(path) {
  const hit = ADMIN_SCOPES.find(([prefix]) => path === prefix || path.startsWith(prefix + '/'));
  return hit ? hit[1] : null;
}

function canUse(user, scope) {
  if (!user) return false;
  if (user.role === 'owner') return true;
  if (!scope) return true;
  if (scope === 'password') return true;
  if (scope === 'accounts') return false;
  return (user.permissions || []).includes(scope);
}

async function getSessionUser(request, db) {
  const cookies = parseCookies(request.headers.get('cookie'));
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, u.permissions, s.id AS session_id, s.expires_at
       FROM sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .bind(tokenHash)
    .first();
  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE id = ?').bind(row.session_id).run();
    return null;
  }
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    permissions: parsePermissions(row.permissions),
    sessionId: row.session_id,
  };
}

async function createSession(db, userId, requestUrl) {
  const token = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400 * 1000).toISOString();
  await db
    .prepare('INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
    .bind(userId, tokenHash, expiresAt)
    .run();
  return sessionCookieHeader(token, SESSION_DAYS * 86400, requestUrl);
}

async function logAudit(db, userId, action, entity, detail = '') {
  try {
    await db
      .prepare('INSERT INTO audit_logs (user_id, action, entity, detail) VALUES (?, ?, ?, ?)')
      .bind(userId, cleanStr(action, 80), cleanStr(entity, 80), cleanStr(detail, 240))
      .run();
  } catch {
    // Non-fatal logging failure.
  }
}

async function ensureExtraSchema(db) {
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS projects (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          name_en TEXT NOT NULL DEFAULT '',
          category_ar TEXT NOT NULL DEFAULT '',
          category_en TEXT NOT NULL DEFAULT '',
          description_ar TEXT NOT NULL DEFAULT '',
          description_en TEXT NOT NULL DEFAULT '',
          image_url TEXT NOT NULL DEFAULT '',
          live_url TEXT NOT NULL DEFAULT '',
          tech TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'draft',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`
      )
      .run();
  } catch {
    // Ignore if already exists or insufficient permissions.
  }
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS media (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          filename TEXT NOT NULL DEFAULT '',
          mime TEXT NOT NULL DEFAULT '',
          size INTEGER NOT NULL DEFAULT 0,
          data BLOB NOT NULL,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`
      )
      .run();
  } catch {
    // Ignore if already exists.
  }
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS post_views (
          slug TEXT PRIMARY KEY,
          count INTEGER NOT NULL DEFAULT 0,
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`
      )
      .run();
  } catch {
    // Ignore if already exists.
  }
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS password_resets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at TEXT NOT NULL,
          used_at TEXT,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`
      )
      .run();
  } catch {
    // Ignore if already exists.
  }
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS seo (
          path TEXT PRIMARY KEY,
          title TEXT NOT NULL DEFAULT '',
          description TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`
      )
      .run();
  } catch {
    // Ignore if already exists.
  }
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS pages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT NOT NULL UNIQUE,
          title_ar TEXT NOT NULL DEFAULT '',
          description_ar TEXT NOT NULL DEFAULT '',
          content_ar TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'draft',
          show_in_nav INTEGER NOT NULL DEFAULT 0,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`
      )
      .run();
  } catch {
    // Ignore if already exists.
  }
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS ads (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL DEFAULT '',
          image_url TEXT NOT NULL DEFAULT '',
          target_url TEXT NOT NULL DEFAULT '',
          active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`
      )
      .run();
  } catch {
    // Ignore if already exists.
  }
  const cols = [
    "ALTER TABLE admin_users ADD COLUMN permissions TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE blog_posts ADD COLUMN content_ar TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE blog_posts ADD COLUMN content_en TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE blog_posts ADD COLUMN cover_url TEXT NOT NULL DEFAULT ''",
  ];
  for (const sql of cols) {
    try {
      await db.prepare(sql).run();
    } catch {
      // Column already exists.
    }
  }
}

async function handleApi(request, env, url, ctx) {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  const db = env.DB;

  if (path === '/api/health' && method === 'GET') {
    if (!db) {
      return json({ ok: true, dbBound: false, needsSetup: true, message: 'D1 binding DB is not configured yet.' });
    }
    try {
      const cnt = await getAdminUserCount(db);
      return json({
        ok: true,
        dbBound: true,
        needsSetup: cnt === 0,
        mail: Boolean(env && env.RESEND_API_KEY),
      });
    } catch {
      return json({ ok: false, dbBound: true, error: 'Database schema not applied. Run db/schema.sql on D1.' }, 500);
    }
  }

  if (!db) {
    return json({ error: 'قاعدة بيانات Cloudflare D1 غير مربوطة بعد. اربط binding باسم DB في إعدادات Cloudflare Pages.' }, 503);
  }

  await ensureExtraSchema(db);

  // ===== Public read-only endpoints for published content =====
  // One hit per article read. Cheap upsert, no session needed.
  if (path === '/api/views' && method === 'POST') {
    const body = await readJsonBody(request);
    const slug = cleanStr(body && body.slug, 120);
    if (!slug) return json({ error: 'bad slug' }, 400);
    const post = await db.prepare("SELECT slug FROM blog_posts WHERE slug = ? AND status = 'published'").bind(slug).first();
    if (!post) return json({ ok: false }, 404);
    await db
      .prepare(
        `INSERT INTO post_views (slug, count) VALUES (?, 1)
         ON CONFLICT(slug) DO UPDATE SET count = count + 1, updated_at = datetime('now')`
      )
      .bind(slug)
      .run();
    return json({ ok: true });
  }

  // SEO overrides he saved in the admin.
  if (path === '/api/public/seo' && method === 'GET') {
    const res = await db.prepare('SELECT path, title, description FROM seo').all();
    return json({ seo: res.results || [] }, 200, { 'cache-control': 'public, max-age=60' });
  }

  // Site pages written in the admin.
  if (path === '/api/public/pages' && method === 'GET') {
    const res = await db
      .prepare(
        `SELECT slug, title_ar, description_ar, show_in_nav, sort_order
         FROM pages WHERE status = 'published' ORDER BY sort_order ASC, id ASC`
      )
      .all();
    return json({ pages: res.results || [] }, 200, { 'cache-control': 'public, max-age=60' });
  }

  const pubPageMatch = path.match(/^\/api\/public\/pages\/([a-z0-9-]+)$/i);
  if (pubPageMatch && method === 'GET') {
    const page = await db
      .prepare(
        `SELECT slug, title_ar, description_ar, content_ar FROM pages
         WHERE slug = ? AND status = 'published'`
      )
      .bind(pubPageMatch[1].toLowerCase())
      .first();
    if (!page) return json({ error: 'not found' }, 404);
    return json({ page }, 200, { 'cache-control': 'public, max-age=60' });
  }

  // Ads: only the active ones, newest first, for the article slot.
  if (path === '/api/public/ads' && method === 'GET') {
    const res = await db
      .prepare('SELECT id, title, image_url, target_url FROM ads WHERE active = 1 ORDER BY id DESC LIMIT 5')
      .all();
    return json({ ads: res.results || [] }, 200, { 'cache-control': 'public, max-age=60' });
  }

  if (path === '/api/public/projects' && method === 'GET') {
    const res = await db
      .prepare(
        `SELECT id, slug, name, name_en, category_ar, category_en, description_ar, description_en,
                image_url, live_url, tech, sort_order
         FROM projects
         WHERE status = 'published'
         ORDER BY sort_order ASC, id DESC`
      )
      .all();
    return json({ projects: res.results || [] }, 200, { 'cache-control': 'public, max-age=60' });
  }

  if (path === '/api/public/posts' && method === 'GET') {
    const res = await db
      .prepare(
        `SELECT id, slug, title_ar, title_en, excerpt_ar, excerpt_en, cover_url, published_at
         FROM blog_posts
         WHERE status = 'published'
         ORDER BY COALESCE(published_at, created_at) DESC, id DESC`
      )
      .all();
    return json({ posts: res.results || [] }, 200, { 'cache-control': 'public, max-age=60' });
  }

  const pubPostMatch = path.match(/^\/api\/public\/posts\/([a-z0-9-]+)$/i);
  if (pubPostMatch && method === 'GET') {
    const slug = pubPostMatch[1].toLowerCase();
    const post = await db
      .prepare(
        `SELECT id, slug, title_ar, title_en, excerpt_ar, excerpt_en, content_ar, content_en, cover_url, published_at
         FROM blog_posts
         WHERE slug = ? AND status = 'published'`
      )
      .bind(slug)
      .first();
    if (!post) return json({ error: 'المقال غير موجود.' }, 404);
    return json({ post }, 200, { 'cache-control': 'public, max-age=60' });
  }

  // Public lead submission from website contact/start form.
  if (path === '/api/inquiries' && method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'Invalid JSON body.' }, 400);
    // Honeypot spam protection.
    if (cleanStr(body.website, 100)) return json({ ok: true }, 201);

    const name = cleanStr(body.name, 120);
    const whatsapp = cleanStr(body.whatsapp, 40);
    if (name.length < 2) return json({ error: 'Name is required.' }, 400);
    if (whatsapp.replace(/\D/g, '').length < 9) return json({ error: 'Valid WhatsApp number is required.' }, 400);

    const res = await db
      .prepare(
        `INSERT INTO inquiries (name, whatsapp, project_type, project_size, languages, details, locale, page_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        name,
        whatsapp,
        cleanStr(body.project_type, 120),
        cleanStr(body.project_size, 120),
        cleanStr(body.languages, 120),
        cleanStr(body.details, 2000),
        cleanStr(body.locale, 10) === 'en' ? 'en' : 'ar',
        cleanStr(body.page_url, 200)
      )
      .run();

    return json({ ok: true, id: res.meta?.last_row_id ?? null }, 201);
  }

  // Auth: current session status.
  if (path === '/api/auth/me' && method === 'GET') {
    const userCount = await getAdminUserCount(db);
    const user = await getSessionUser(request, db);
    return json({ authenticated: !!user, needsSetup: userCount === 0, user });
  }

  // Auth: one-time first admin setup (locked as soon as any user exists).
  if (path === '/api/auth/setup' && method === 'POST') {
    const existingCount = await getAdminUserCount(db);
    if (existingCount > 0) {
      return json({ error: 'تم إعداد حساب الأدمن بالفعل. سجّل الدخول بحسابك.' }, 403);
    }
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
    const name = cleanStr(body.name, 100) || 'المشرف';
    const email = cleanStr(body.email, 160).toLowerCase();
    const password = String(body.password || '');
    if (!email.includes('@')) return json({ error: 'اكتب بريد إلكتروني صحيح.' }, 400);
    if (password.length < 8) return json({ error: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.' }, 400);

    const { hash, salt } = await hashPassword(password);
    const res = await db
      .prepare('INSERT INTO admin_users (email, name, password_hash, password_salt, role) VALUES (?, ?, ?, ?, ?)')
      .bind(email, name, hash, salt, 'owner')
      .run();
    const userId = res.meta?.last_row_id;
    const cookie = await createSession(db, userId, url);
    await logAudit(db, userId, 'setup', 'admin_user', email);
    return json(
      { ok: true, user: { id: userId, email, name, role: 'owner' } },
      201,
      { 'set-cookie': cookie }
    );
  }

  // Auth: login.
  if (path === '/api/auth/forgot' && method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
    const email = cleanStr(body.email, 160).toLowerCase();
    const user = email
      ? await db.prepare('SELECT id, email FROM admin_users WHERE email = ?').bind(email).first()
      : null;
    // Same answer either way, so this cannot be used to discover accounts.
    if (user) {
      const token = bytesToHex(crypto.getRandomValues(new Uint8Array(24)));
      const tokenHash = await sha256Hex(token);
      const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      await db
        .prepare('INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
        .bind(user.id, tokenHash, expires)
        .run();
      const link = `https://koura.top/admin/?reset=${token}`;
      const mail = await sendMail(env, {
        to: user.email,
        subject: 'إعادة تعيين كلمة المرور - KOURA',
        text: `لتعيين كلمة مرور جديدة، افتح الرابط ده خلال ساعة:\n${link}\n\nلو مش أنت اللي طلبت، تجاهل الرسالة.`,
      });
      await logAudit(db, user.id, 'password_reset_request', 'user', mail.sent ? 'sent' : mail.reason || 'failed');
      if (!mail.sent) {
        return json(
          {
            ok: false,
            mailSent: false,
            error: 'إرسال البريد من الموقع مش مفعّل حاليًا. غيّر كلمة المرور من تبويب «الحسابات» وأنت مسجّل الدخول.',
          },
          503
        );
      }
      return json({ ok: true, mailSent: true });
    }
    return json({ ok: true, mailSent: false });
  }

  if (path === '/api/auth/reset' && method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
    const token = String(body.token || '').trim();
    const password = String(body.password || '');
    if (!token || password.length < 8) return json({ error: 'كلمة المرور لازم 8 حروف على الأقل.' }, 400);
    const tokenHash = await sha256Hex(token);
    const row = await db
      .prepare("SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?")
      .bind(tokenHash)
      .first();
    if (!row || row.used_at || new Date(row.expires_at).getTime() < Date.now()) {
      return json({ error: 'الرابط غير صالح أو انتهت مدته.' }, 400);
    }
    const { hash, salt } = await hashPassword(password);
    await db.prepare('UPDATE admin_users SET password_hash = ?, password_salt = ? WHERE id = ?').bind(hash, salt, row.user_id).run();
    await db.prepare("UPDATE password_resets SET used_at = datetime('now') WHERE id = ?").bind(row.id).run();
    await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(row.user_id).run();
    await logAudit(db, row.user_id, 'password_reset', 'user', 'done');
    return json({ ok: true });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const body = await readJsonBody(request);
    if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
    const email = cleanStr(body.email, 160).toLowerCase();
    const password = String(body.password || '');
    if (!email || !password) return json({ error: 'أدخل البريد الإلكتروني وكلمة المرور.' }, 400);

    const user = await db
      .prepare('SELECT id, email, name, role, password_hash, password_salt FROM admin_users WHERE email = ?')
      .bind(email)
      .first();
    if (!user) return json({ error: 'بيانات الدخول غير صحيحة.' }, 401);

    const { hash } = await hashPassword(password, user.password_salt);
    if (!timingSafeEqualHex(hash, user.password_hash)) {
      return json({ error: 'بيانات الدخول غير صحيحة.' }, 401);
    }

    const cookie = await createSession(db, user.id, url);
    await logAudit(db, user.id, 'login', 'session', email);
    return json(
      { ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } },
      200,
      { 'set-cookie': cookie }
    );
  }

  // Auth: logout.
  if (path === '/api/auth/logout' && method === 'POST') {
    const user = await getSessionUser(request, db);
    if (user) {
      await db.prepare('DELETE FROM sessions WHERE id = ?').bind(user.sessionId).run();
      await logAudit(db, user.id, 'logout', 'session', user.email);
    }
    return json({ ok: true }, 200, { 'set-cookie': sessionCookieHeader('', 0, url) });
  }

  // Protected admin routes.
  if (path.startsWith('/api/admin/')) {
    const user = await getSessionUser(request, db);
    if (!user) return json({ error: 'يلزم تسجيل الدخول.' }, 401);
    await ensureExtraSchema(db);

    // A restricted admin cannot reach a section they were not given, and cannot
    // touch accounts at all. The owner is never restricted.
    const scope = scopeFor(path);
    if (!canUse(user, scope)) {
      return json({ error: 'مالكش صلاحية على القسم ده.' }, 403);
    }

    // Media library: list.
    if (path === '/api/admin/uploads' && method === 'GET') {
      const res = await db
        .prepare('SELECT id, filename, mime, size, created_at FROM media ORDER BY id DESC LIMIT 100')
        .all();
      const uploads = (res.results || []).map((row) => ({ ...row, url: `/media/${row.id}` }));
      return json({ uploads });
    }

    // Media library: upload. JSON + base64 keeps this worker free of multipart parsing;
    // the admin compresses in the browser before it gets here.
    if (path === '/api/admin/uploads' && method === 'POST') {
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
      const mime = cleanStr(body.mime, 80).toLowerCase();
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(mime)) {
        return json({ error: 'الصور فقط: JPG أو PNG أو WebP أو GIF.' }, 400);
      }
      const base64 = String(body.data || '');
      if (!base64) return json({ error: 'لم يتم إرسال صورة.' }, 400);
      let bytes;
      try {
        bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      } catch {
        return json({ error: 'الصورة غير صالحة.' }, 400);
      }
      if (bytes.byteLength > 900 * 1024) {
        return json({ error: 'الصورة أكبر من 900 كيلوبايت بعد الضغط.' }, 413);
      }
      const filename = cleanStr(body.filename, 160) || 'image';
      // Stored as base64 text: binding a Uint8Array makes D1 keep a
      // comma-joined string instead of a blob, which corrupts the image.
      const res = await db
        .prepare('INSERT INTO media (filename, mime, size, data) VALUES (?, ?, ?, ?)')
        .bind(filename, mime, bytes.byteLength, base64)
        .run();
      const id = res.meta?.last_row_id ?? null;
      await logAudit(db, user.id, 'upload', 'media', String(id));
      return json({ ok: true, id, url: `/media/${id}` }, 201);
    }

    // Media library: delete.
    if (path.startsWith('/api/admin/uploads/') && method === 'DELETE') {
      const id = Number(path.split('/').pop());
      if (!Number.isFinite(id)) return json({ error: 'معرّف غير صالح.' }, 400);
      await db.prepare('DELETE FROM media WHERE id = ?').bind(id).run();
      await logAudit(db, user.id, 'delete', 'media', String(id));
      return json({ ok: true });
    }

    // Admin accounts: list, add, remove, and change your own password.
    if (path === '/api/admin/users' && method === 'GET') {
      const res = await db
        .prepare('SELECT id, email, name, role, permissions, created_at FROM admin_users ORDER BY id ASC')
        .all();
      const users = (res.results || []).map((row) => ({ ...row, permissions: parsePermissions(row.permissions) }));
      return json({ users });
    }

    if (path === '/api/admin/users' && method === 'POST') {
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
      const email = cleanStr(body.email, 160).toLowerCase();
      const name = cleanStr(body.name, 120) || email;
      const password = String(body.password || '');
      if (!email || !email.includes('@')) return json({ error: 'بريد إلكتروني غير صالح.' }, 400);
      if (password.length < 8) return json({ error: 'كلمة المرور لازم 8 حروف على الأقل.' }, 400);
      const { hash, salt } = await hashPassword(password);
      const permissions = Array.isArray(body.permissions) ? body.permissions.filter((item) => typeof item === 'string') : [];
      try {
        await db
          .prepare("INSERT INTO admin_users (email, name, password_hash, password_salt, role, permissions) VALUES (?, ?, ?, ?, 'admin', ?)")
          .bind(email, name, hash, salt, JSON.stringify(permissions))
          .run();
      } catch {
        return json({ error: 'البريد ده مستخدم بالفعل.' }, 409);
      }
      await logAudit(db, user.id, 'create', 'admin_user', email);
      return json({ ok: true }, 201);
    }

    const userMatch = path.match(/^\/api\/admin\/users\/(\d+)$/);
    if (userMatch && method === 'PATCH') {
      const id = Number(userMatch[1]);
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
      const target = await db.prepare('SELECT id, role FROM admin_users WHERE id = ?').bind(id).first();
      if (!target) return json({ error: 'الحساب غير موجود.' }, 404);
      if (target.role === 'owner') return json({ error: 'صلاحيات المالك ثابتة، مش ممكن تتقيد.' }, 400);
      const permissions = Array.isArray(body.permissions)
        ? body.permissions.filter((item) => typeof item === 'string' && item !== 'accounts')
        : [];
      await db.prepare('UPDATE admin_users SET permissions = ? WHERE id = ?').bind(JSON.stringify(permissions), id).run();
      await logAudit(db, user.id, 'update', 'admin_user_permissions', String(id));
      return json({ ok: true, permissions });
    }

    if (userMatch && method === 'DELETE') {
      const id = Number(userMatch[1]);
      if (id === user.id) return json({ error: 'مش ممكن تحذف حسابك الحالي.' }, 400);
      const owners = await db.prepare("SELECT COUNT(*) AS cnt FROM admin_users WHERE role = 'owner'").first();
      const target = await db.prepare('SELECT id, role FROM admin_users WHERE id = ?').bind(id).first();
      if (!target) return json({ error: 'الحساب غير موجود.' }, 404);
      if (target.role === 'owner' && Number(owners?.cnt || 0) <= 1) {
        return json({ error: 'لازم يفضل حساب مالك واحد على الأقل.' }, 400);
      }
      await db.prepare('DELETE FROM admin_users WHERE id = ?').bind(id).run();
      await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id).run();
      await logAudit(db, user.id, 'delete', 'admin_user', String(id));
      return json({ ok: true });
    }

    if (path === '/api/admin/password' && method === 'POST') {
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
      const current = String(body.current || '');
      const next = String(body.next || '');
      if (next.length < 8) return json({ error: 'كلمة المرور الجديدة لازم 8 حروف على الأقل.' }, 400);
      const row = await db
        .prepare('SELECT password_hash, password_salt FROM admin_users WHERE id = ?')
        .bind(user.id)
        .first();
      const check = await hashPassword(current, row.password_salt);
      if (!timingSafeEqualHex(check.hash, row.password_hash)) {
        return json({ error: 'كلمة المرور الحالية غير صحيحة.' }, 401);
      }
      const { hash, salt } = await hashPassword(next);
      await db.prepare('UPDATE admin_users SET password_hash = ?, password_salt = ? WHERE id = ?').bind(hash, salt, user.id).run();
      await logAudit(db, user.id, 'password_change', 'user', 'self');
      return json({ ok: true });
    }

    // SEO overrides: read all, save one, clear one.
    if (path === '/api/admin/seo' && method === 'GET') {
      const res = await db.prepare('SELECT path, title, description, updated_at FROM seo ORDER BY path ASC').all();
      return json({ seo: res.results || [] });
    }

    if (path === '/api/admin/seo' && method === 'PUT') {
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
      const target = String(body.path || '').trim();
      if (!target.startsWith('/')) return json({ error: 'المسار لازم يبدأ بشرطة مائلة، مثال /ar/pricing/' }, 400);
      const title = cleanStr(body.title, 200);
      const description = cleanStr(body.description, 400);
      if (!title && !description) {
        await db.prepare('DELETE FROM seo WHERE path = ?').bind(target).run();
        await logAudit(db, user.id, 'delete', 'seo', target);
        return json({ ok: true, cleared: true });
      }
      await db
        .prepare(
          `INSERT INTO seo (path, title, description, updated_at) VALUES (?, ?, ?, datetime('now'))
           ON CONFLICT(path) DO UPDATE SET title = excluded.title, description = excluded.description, updated_at = datetime('now')`
        )
        .bind(target, title, description)
        .run();
      await logAudit(db, user.id, 'update', 'seo', target);
      triggerRebuild(env, ctx, `seo:${target}`);
      return json({ ok: true });
    }

    // Site pages: list, create, update, delete.
    if (path === '/api/admin/pages' && method === 'GET') {
      const res = await db.prepare('SELECT * FROM pages ORDER BY sort_order ASC, id ASC').all();
      return json({ pages: res.results || [] });
    }

    if (path === '/api/admin/pages' && method === 'POST') {
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
      const titleAr = cleanStr(body.title_ar, 180);
      const slug = slugify(body.slug || body.title_ar);
      if (!titleAr) return json({ error: 'عنوان الصفحة مطلوب.' }, 400);
      if (!slug) return json({ error: 'رابط الصفحة (slug) بالإنجليزية مطلوب.' }, 400);
      const status = ALLOWED_PUBLISH_STATUSES.has(body.status) ? body.status : 'draft';
      const reserved = new Set(['', 'services', 'work', 'about', 'contact', 'blog', 'privacy', 'terms', 'founder', 'admin']);
      if (reserved.has(slug)) return json({ error: 'هذا الرابط محجوز لصفحة موجودة.' }, 409);
      try {
        const res = await db
          .prepare(
            `INSERT INTO pages (slug, title_ar, description_ar, content_ar, status, show_in_nav, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            slug,
            titleAr,
            cleanStr(body.description_ar, 400),
            cleanStr(body.content_ar, 20000),
            status,
            body.show_in_nav ? 1 : 0,
            Number(body.sort_order) || 0
          )
          .run();
        const page = await db.prepare('SELECT * FROM pages WHERE id = ?').bind(res.meta?.last_row_id).first();
        await logAudit(db, user.id, 'create', 'page', slug);
        if (status === 'published') {
          triggerRebuild(env, ctx, `page:${slug}`);
          pingIndexNow(env, ctx, [`https://koura.top/ar/${slug}/`, 'https://koura.top/sitemap.xml']);
        }
        return json({ ok: true, page }, 201);
      } catch {
        return json({ error: 'هذا الرابط مستخدم بالفعل.' }, 409);
      }
    }

    const pageMatch = path.match(/^\/api\/admin\/pages\/(\d+)$/);
    if (pageMatch) {
      const id = Number(pageMatch[1]);
      if (method === 'PATCH') {
        const body = await readJsonBody(request);
        if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
        const current = await db.prepare('SELECT * FROM pages WHERE id = ?').bind(id).first();
        if (!current) return json({ error: 'الصفحة غير موجودة.' }, 404);
        const nextStatus = ALLOWED_PUBLISH_STATUSES.has(body.status) ? body.status : current.status;
        await db
          .prepare(
            `UPDATE pages SET slug = ?, title_ar = ?, description_ar = ?, content_ar = ?,
               status = ?, show_in_nav = ?, sort_order = ?, updated_at = datetime('now')
             WHERE id = ?`
          )
          .bind(
            slugify(body.slug ?? current.slug) || current.slug,
            cleanStr(body.title_ar ?? current.title_ar, 180),
            cleanStr(body.description_ar ?? current.description_ar, 400),
            cleanStr(body.content_ar ?? current.content_ar, 20000) || current.content_ar || '',
            nextStatus,
            (body.show_in_nav === undefined ? current.show_in_nav : body.show_in_nav) ? 1 : 0,
            body.sort_order === undefined ? current.sort_order : Number(body.sort_order) || 0,
            id
          )
          .run();
        const page = await db.prepare('SELECT * FROM pages WHERE id = ?').bind(id).first();
        await logAudit(db, user.id, 'update', 'page', page.slug);
        triggerRebuild(env, ctx, `page:${page.slug}`);
        if (page.status === 'published') {
          pingIndexNow(env, ctx, [`https://koura.top/ar/${page.slug}/`, 'https://koura.top/sitemap.xml']);
        }
        return json({ ok: true, page });
      }
      if (method === 'DELETE') {
        await db.prepare('DELETE FROM pages WHERE id = ?').bind(id).run();
        await logAudit(db, user.id, 'delete', 'page', String(id));
        triggerRebuild(env, ctx, `page-deleted:${id}`);
        return json({ ok: true });
      }
    }

    // Ads: list, create, update, delete.
    if (path === '/api/admin/ads' && method === 'GET') {
      const res = await db.prepare('SELECT * FROM ads ORDER BY id DESC').all();
      return json({ ads: res.results || [] });
    }

    if (path === '/api/admin/ads' && method === 'POST') {
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
      const imageUrl = cleanUrl(body.image_url, 400);
      const targetUrl = cleanUrl(body.target_url, 400);
      if (!imageUrl) return json({ error: 'اختر صورة للإعلان.' }, 400);
      if (!targetUrl) return json({ error: 'رابط الإعلان مطلوب.' }, 400);
      const title = cleanStr(body.title, 160);
      const active = body.active === false || body.active === 0 ? 0 : 1;
      const res = await db
        .prepare('INSERT INTO ads (title, image_url, target_url, active) VALUES (?, ?, ?, ?)')
        .bind(title, imageUrl, targetUrl, active)
        .run();
      await logAudit(db, user.id, 'create', 'ad', String(res.meta?.last_row_id ?? ''));
      const ad = await db.prepare('SELECT * FROM ads WHERE id = ?').bind(res.meta?.last_row_id).first();
      return json({ ok: true, ad }, 201);
    }

    const adMatch = path.match(/^\/api\/admin\/ads\/(\d+)$/);
    if (adMatch) {
      const id = Number(adMatch[1]);
      if (method === 'PATCH') {
        const body = await readJsonBody(request);
        if (!body) return json({ error: 'بيانات غير صالحة.' }, 400);
        const current = await db.prepare('SELECT * FROM ads WHERE id = ?').bind(id).first();
        if (!current) return json({ error: 'الإعلان غير موجود.' }, 404);
        const active = body.active === undefined ? current.active : body.active ? 1 : 0;
        await db
          .prepare('UPDATE ads SET title = ?, image_url = ?, target_url = ?, active = ? WHERE id = ?')
          .bind(
            cleanStr(body.title ?? current.title, 160),
            cleanUrl(body.image_url ?? current.image_url, 400) || current.image_url,
            cleanUrl(body.target_url ?? current.target_url, 400) || current.target_url,
            active,
            id
          )
          .run();
        await logAudit(db, user.id, 'update', 'ad', String(id));
        const ad = await db.prepare('SELECT * FROM ads WHERE id = ?').bind(id).first();
        return json({ ok: true, ad });
      }
      if (method === 'DELETE') {
        await db.prepare('DELETE FROM ads WHERE id = ?').bind(id).run();
        await logAudit(db, user.id, 'delete', 'ad', String(id));
        return json({ ok: true });
      }
    }

    // Overview KPIs + recent logs.
    if (path === '/api/admin/overview' && method === 'GET') {
      const [inqTotal, inqNew, postsPublished, postsDraft, projPublished, projDraft, recentInquiries, recentLogs] =
        await Promise.all([
          db.prepare('SELECT COUNT(*) AS cnt FROM inquiries').first(),
          db.prepare("SELECT COUNT(*) AS cnt FROM inquiries WHERE status = 'new'").first(),
          db.prepare("SELECT COUNT(*) AS cnt FROM blog_posts WHERE status = 'published'").first(),
          db.prepare("SELECT COUNT(*) AS cnt FROM blog_posts WHERE status = 'draft'").first(),
          db.prepare("SELECT COUNT(*) AS cnt FROM projects WHERE status = 'published'").first(),
          db.prepare("SELECT COUNT(*) AS cnt FROM projects WHERE status = 'draft'").first(),
          db.prepare('SELECT id, name, whatsapp, project_type, status, created_at FROM inquiries ORDER BY id DESC LIMIT 6').all(),
          db.prepare('SELECT id, action, entity, detail, created_at FROM audit_logs ORDER BY id DESC LIMIT 8').all(),
        ]);
      return json({
        stats: {
          totalInquiries: Number(inqTotal?.cnt || 0),
          newInquiries: Number(inqNew?.cnt || 0),
          publishedPosts: Number(postsPublished?.cnt || 0),
          draftPosts: Number(postsDraft?.cnt || 0),
          publishedProjects: Number(projPublished?.cnt || 0),
          draftProjects: Number(projDraft?.cnt || 0),
        },
        recentInquiries: recentInquiries.results || [],
        recentLogs: recentLogs.results || [],
      });
    }

    // Inquiries list.
    if (path === '/api/admin/inquiries' && method === 'GET') {
      const status = cleanStr(url.searchParams.get('status'), 20);
      const q = cleanStr(url.searchParams.get('q'), 80);
      const clauses = [];
      const params = [];
      if (ALLOWED_STATUSES.has(status)) {
        clauses.push('status = ?');
        params.push(status);
      }
      if (q) {
        clauses.push('(name LIKE ? OR whatsapp LIKE ? OR project_type LIKE ? OR details LIKE ?)');
        const like = `%${q}%`;
        params.push(like, like, like, like);
      }
      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const stmt = db.prepare(`SELECT * FROM inquiries ${where} ORDER BY id DESC LIMIT 200`);
      const res = params.length ? await stmt.bind(...params).all() : await stmt.all();
      return json({ inquiries: res.results || [] });
    }

    // Inquiry update / delete.
    const inqMatch = path.match(/^\/api\/admin\/inquiries\/(\d+)$/);
    if (inqMatch) {
      const id = Number(inqMatch[1]);
      if (method === 'PATCH') {
        const body = await readJsonBody(request);
        if (!body) return json({ error: 'Invalid JSON.' }, 400);
        const status = body.status !== undefined ? cleanStr(body.status, 20) : null;
        if (status !== null && !ALLOWED_STATUSES.has(status)) {
          return json({ error: 'حالة غير صالحة.' }, 400);
        }
        const notes = body.notes !== undefined ? cleanStr(body.notes, 2000) : null;
        if (status !== null && notes !== null) {
          await db.prepare("UPDATE inquiries SET status = ?, notes = ?, updated_at = datetime('now') WHERE id = ?").bind(status, notes, id).run();
        } else if (status !== null) {
          await db.prepare("UPDATE inquiries SET status = ?, updated_at = datetime('now') WHERE id = ?").bind(status, id).run();
        } else if (notes !== null) {
          await db.prepare("UPDATE inquiries SET notes = ?, updated_at = datetime('now') WHERE id = ?").bind(notes, id).run();
        }
        await logAudit(db, user.id, 'update', 'inquiry', `#${id} ${status || ''}`.trim());
        const updated = await db.prepare('SELECT * FROM inquiries WHERE id = ?').bind(id).first();
        return json({ ok: true, inquiry: updated });
      }
      if (method === 'DELETE') {
        await db.prepare('DELETE FROM inquiries WHERE id = ?').bind(id).run();
        await logAudit(db, user.id, 'delete', 'inquiry', `#${id}`);
        return json({ ok: true });
      }
    }

    // ===== Projects CRUD =====
    if (path === '/api/admin/projects' && method === 'GET') {
      const res = await db.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id DESC').all();
      return json({ projects: res.results || [] });
    }

    if (path === '/api/admin/projects' && method === 'POST') {
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'Invalid JSON.' }, 400);
      const name = cleanStr(body.name, 140);
      const slug = slugify(body.slug || body.name_en || name);
      if (!name) return json({ error: 'اسم المشروع مطلوب.' }, 400);
      if (!slug) return json({ error: 'الرابط (slug) بالإنجليزية مطلوب.' }, 400);
      const status = ALLOWED_PUBLISH_STATUSES.has(body.status) ? body.status : 'draft';
      const sortOrder = Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 0;

      try {
        const res = await db
          .prepare(
            `INSERT INTO projects
             (slug, name, name_en, category_ar, category_en, description_ar, description_en, image_url, live_url, tech, status, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            slug,
            name,
            cleanStr(body.name_en, 140),
            cleanStr(body.category_ar, 120),
            cleanStr(body.category_en, 120),
            cleanStr(body.description_ar, 800),
            cleanStr(body.description_en, 800),
            cleanUrl(body.image_url, 400),
            cleanUrl(body.live_url, 400),
            cleanStr(body.tech, 300),
            status,
            sortOrder
          )
          .run();
        const project = await db.prepare('SELECT * FROM projects WHERE id = ?').bind(res.meta?.last_row_id).first();
        await logAudit(db, user.id, 'create', 'project', slug);
        return json({ ok: true, project }, 201);
      } catch {
        return json({ error: 'هذا الرابط (slug) مستخدم لمشروع آخر بالفعل.' }, 409);
      }
    }

    const projectMatch = path.match(/^\/api\/admin\/projects\/(\d+)$/);
    if (projectMatch) {
      const id = Number(projectMatch[1]);
      if (method === 'PATCH') {
        const body = await readJsonBody(request);
        if (!body) return json({ error: 'Invalid JSON.' }, 400);
        const current = await db.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first();
        if (!current) return json({ error: 'المشروع غير موجود.' }, 404);
        const nextStatus = ALLOWED_PUBLISH_STATUSES.has(body.status) ? body.status : current.status;
        const nextOrder = body.sort_order !== undefined && Number.isFinite(Number(body.sort_order))
          ? Number(body.sort_order)
          : current.sort_order;
        try {
          await db
            .prepare(
              `UPDATE projects
               SET slug = ?, name = ?, name_en = ?, category_ar = ?, category_en = ?,
                   description_ar = ?, description_en = ?, image_url = ?, live_url = ?,
                   tech = ?, status = ?, sort_order = ?, updated_at = datetime('now')
               WHERE id = ?`
            )
            .bind(
              slugify(body.slug ?? current.slug) || current.slug,
              cleanStr(body.name ?? current.name, 140),
              cleanStr(body.name_en ?? current.name_en, 140),
              cleanStr(body.category_ar ?? current.category_ar, 120),
              cleanStr(body.category_en ?? current.category_en, 120),
              cleanStr(body.description_ar ?? current.description_ar, 800),
              cleanStr(body.description_en ?? current.description_en, 800),
              body.image_url !== undefined ? cleanUrl(body.image_url, 400) : current.image_url,
              body.live_url !== undefined ? cleanUrl(body.live_url, 400) : current.live_url,
              cleanStr(body.tech ?? current.tech, 300),
              nextStatus,
              nextOrder,
              id
            )
            .run();
          const updated = await db.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first();
          await logAudit(db, user.id, 'update', 'project', updated.slug);
          return json({ ok: true, project: updated });
        } catch {
          return json({ error: 'هذا الرابط (slug) مستخدم لمشروع آخر.' }, 409);
        }
      }
      if (method === 'DELETE') {
        await db.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();
        await logAudit(db, user.id, 'delete', 'project', `#${id}`);
        return json({ ok: true });
      }
    }

    // ===== Blog posts CRUD =====
    if (path === '/api/admin/posts' && method === 'GET') {
      const res = await db
        .prepare(
          `SELECT p.*, COALESCE(v.count, 0) AS views
           FROM blog_posts p LEFT JOIN post_views v ON v.slug = p.slug
           ORDER BY p.id DESC`
        )
        .all();
      return json({ posts: res.results || [] });
    }

    if (path === '/api/admin/posts' && method === 'POST') {
      const body = await readJsonBody(request);
      if (!body) return json({ error: 'Invalid JSON.' }, 400);
      const titleAr = cleanStr(body.title_ar, 180);
      const slug = slugify(body.slug || body.title_en || titleAr);
      if (!titleAr) return json({ error: 'العنوان بالعربية مطلوب.' }, 400);
      if (!slug) return json({ error: 'الرابط (slug) بالإنجليزية مطلوب.' }, 400);
      const status = ALLOWED_PUBLISH_STATUSES.has(body.status) ? body.status : 'draft';
      const publishedAt = status === 'published' ? new Date().toISOString().slice(0, 10) : null;
      try {
        const res = await db
          .prepare(
            `INSERT INTO blog_posts
             (slug, title_ar, title_en, excerpt_ar, excerpt_en, content_ar, content_en, cover_url, status, published_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            slug,
            titleAr,
            cleanStr(body.title_en, 180),
            cleanStr(body.excerpt_ar, 500),
            cleanStr(body.excerpt_en, 500),
            cleanStr(body.content_ar, 20000),
            cleanStr(body.content_en, 20000),
            cleanUrl(body.cover_url, 400),
            status,
            publishedAt
          )
          .run();
        const post = await db.prepare('SELECT * FROM blog_posts WHERE id = ?').bind(res.meta?.last_row_id).first();
        await logAudit(db, user.id, 'create', 'blog_post', slug);
        if (status === 'published') {
          triggerRebuild(env, ctx, `post:${slug}`);
          pingIndexNow(env, ctx, [`https://koura.top/ar/blog/${slug}/`, 'https://koura.top/ar/blog/', 'https://koura.top/sitemap.xml']);
        }
        return json({ ok: true, post }, 201);
      } catch {
        return json({ error: 'هذا الرابط (slug) مستخدم بالفعل.' }, 409);
      }
    }

    const postMatch = path.match(/^\/api\/admin\/posts\/(\d+)$/);
    if (postMatch) {
      const id = Number(postMatch[1]);
      if (method === 'PATCH') {
        const body = await readJsonBody(request);
        if (!body) return json({ error: 'Invalid JSON.' }, 400);
        const current = await db.prepare('SELECT * FROM blog_posts WHERE id = ?').bind(id).first();
        if (!current) return json({ error: 'المقال غير موجود.' }, 404);
        const nextStatus = ALLOWED_PUBLISH_STATUSES.has(body.status) ? body.status : current.status;
        const nextPublished = nextStatus === 'published' ? (current.published_at || new Date().toISOString().slice(0, 10)) : null;
        await db
          .prepare(
            `UPDATE blog_posts
             SET slug = ?, title_ar = ?, title_en = ?, excerpt_ar = ?, excerpt_en = ?,
                 content_ar = ?, content_en = ?, cover_url = ?, status = ?, published_at = ?, updated_at = datetime('now')
             WHERE id = ?`
          )
          .bind(
            slugify(body.slug ?? current.slug) || current.slug,
            cleanStr(body.title_ar ?? current.title_ar, 180),
            cleanStr(body.title_en ?? current.title_en, 180),
            cleanStr(body.excerpt_ar ?? current.excerpt_ar, 500),
            cleanStr(body.excerpt_en ?? current.excerpt_en, 500),
            // Never let a blank body wipe an article that already has text: an empty
            // field in a form is far more often a loading bug than an intent to erase.
            cleanStr(body.content_ar ?? current.content_ar, 20000) || current.content_ar || '',
            cleanStr(body.content_en ?? current.content_en, 20000) || current.content_en || '',
            body.cover_url !== undefined ? cleanUrl(body.cover_url, 400) : (current.cover_url || ''),
            nextStatus,
            nextPublished,
            id
          )
          .run();
        const updated = await db.prepare('SELECT * FROM blog_posts WHERE id = ?').bind(id).first();
        await logAudit(db, user.id, 'update', 'blog_post', updated.slug);
        triggerRebuild(env, ctx, `post:${updated.slug}`);
        if (updated.status === 'published') {
          pingIndexNow(env, ctx, [`https://koura.top/ar/blog/${updated.slug}/`, 'https://koura.top/ar/blog/', 'https://koura.top/sitemap.xml']);
        }
        return json({ ok: true, post: updated });
      }
      if (method === 'DELETE') {
        await db.prepare('DELETE FROM blog_posts WHERE id = ?').bind(id).run();
        await logAudit(db, user.id, 'delete', 'blog_post', `#${id}`);
        triggerRebuild(env, ctx, `post-deleted:${id}`);
        return json({ ok: true });
      }
    }

    // Site settings read / save.
    if (path === '/api/admin/settings' && method === 'GET') {
      const res = await db.prepare('SELECT key, value, updated_at FROM site_settings ORDER BY key ASC').all();
      const settings = {};
      for (const row of res.results || []) settings[row.key] = row.value;
      return json({ settings });
    }

    if (path === '/api/admin/settings' && method === 'PUT') {
      const body = await readJsonBody(request);
      if (!body || !body.settings || typeof body.settings !== 'object') {
        return json({ error: 'Invalid settings payload.' }, 400);
      }
      const allowedKeys = new Set([
        'whatsapp',
        'phone_display',
        'email',
        'location_ar',
        'announcement_ar',
        'show_starting_prices',
      ]);
      const stmts = [];
      for (const [k, v] of Object.entries(body.settings)) {
        if (!allowedKeys.has(k)) continue;
        stmts.push(
          db
            .prepare(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES (?, ?, datetime('now'))
               ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
            )
            .bind(k, cleanStr(v, 300))
        );
      }
      if (stmts.length) await db.batch(stmts);
      await logAudit(db, user.id, 'update', 'settings', `${stmts.length} keys`);
      return json({ ok: true });
    }

    return json({ error: 'Admin endpoint not found.' }, 404);
  }

  return json({ error: 'API endpoint not found.' }, 404);
}


function base64ToBytes(base64) {
  const binary = atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function serveMedia(env, url) {
  const db = env.DB;
  if (!db) return new Response('Not found', { status: 404 });
  const id = Number(url.pathname.slice('/media/'.length).split('.')[0]);
  if (!Number.isFinite(id) || id <= 0) return new Response('Not found', { status: 404 });
  try {
    const row = await db.prepare('SELECT mime, data FROM media WHERE id = ?').bind(id).first();
    if (!row || !row.data) return new Response('Not found', { status: 404 });
    const stored = row.data;
    const bytes = typeof stored === 'string' ? base64ToBytes(stored) : new Uint8Array(stored);
    return new Response(bytes, {
      headers: {
        'content-type': row.mime || 'application/octet-stream',
        'cache-control': 'public, max-age=31536000, immutable',
        'x-robots-tag': 'noindex',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, url, ctx);
    }

    if (url.pathname.startsWith('/media/')) {
      return serveMedia(env, url);
    }

    const englishPath = url.pathname === '/en'
      ? '/ar/'
      : url.pathname.startsWith('/en/')
        ? '/ar/' + url.pathname.slice(4)
        : null;
    const to = OLD[url.pathname] || englishPath;
    if (to && (request.method === 'GET' || request.method === 'HEAD')) {
      return new Response(null, {
        status: 301,
        headers: {
          location: 'https://koura.top' + to + url.search,
          'cache-control': 'public, max-age=3600',
        },
      });
    }

    // Old store listings and app builds link the exact .html URLs. Pages serves the
    // extensionless file, so answer the .html path with that same content.
    if (request.method === 'GET' && url.pathname.endsWith('.html')) {
      const bare = new URL(url);
      bare.pathname = url.pathname.slice(0, -5);
      const probed = await env.ASSETS.fetch(new Request(bare.toString(), request));
      if (probed.ok) return probed;
    }

    let res = await env.ASSETS.fetch(request);

    // A post written in the admin has no prerendered file until the next build.
    // Serve the blog shell so the client router loads it instead of a 404.
    // A page created in the admin has no prerendered file until the next build.
    const sitePageMatch = url.pathname.match(/^\/ar\/([^/]+)\/?$/);
    if (res.status === 404 && sitePageMatch) {
      let exists = false;
      try {
        const row = await env.DB.prepare("SELECT slug FROM pages WHERE slug = ? AND status = 'published'")
          .bind(decodeURIComponent(sitePageMatch[1]).toLowerCase())
          .first();
        exists = Boolean(row);
      } catch {
        exists = false;
      }
      if (exists) {
        const shell = await env.ASSETS.fetch(new URL('/index.html', url.origin));
        if (shell.ok) {
          const h = new Headers(shell.headers);
          h.set('content-type', 'text/html; charset=utf-8');
          h.set('cache-control', 'public, max-age=60');
          h.delete('content-length');
          return new Response(shell.body, { status: 200, headers: h });
        }
      }
    }

    const blogMatch = url.pathname.match(/^\/ar\/blog\/([^/]+)\/?$/);
    if (res.status === 404 && blogMatch) {
      // Only fall back for a post that really exists, so a typo still 404s.
      let exists = false;
      try {
        const row = await env.DB.prepare("SELECT slug FROM blog_posts WHERE slug = ? AND status = 'published'")
          .bind(decodeURIComponent(blogMatch[1]).toLowerCase())
          .first();
        exists = Boolean(row);
      } catch {
        exists = false;
      }
      if (!exists) return res;
      const shell = await env.ASSETS.fetch(new URL('/ar/blog/index.html', url.origin));
      if (shell.ok) {
        const h = new Headers(shell.headers);
        h.set('content-type', 'text/html; charset=utf-8');
        h.set('cache-control', 'public, max-age=60');
        h.delete('content-length');
        res = new Response(shell.body, { status: 200, headers: h });
      }
    }

    const t = TYPES[url.pathname];
    if (t) {
      const h = new Headers(res.headers);
      h.set('content-type', t);
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }

    if (url.pathname === '/admin' || url.pathname.indexOf('/admin/') === 0) {
      const h = new Headers(res.headers);
      h.set('x-robots-tag', 'noindex, nofollow');
      h.set('cache-control', 'no-store');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }

    return res;
  },
};
