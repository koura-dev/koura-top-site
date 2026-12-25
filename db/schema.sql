-- KOURA Software Solutions — Cloudflare D1 Schema
-- Apply with: npx wrangler d1 execute koura-db --file=./db/schema.sql

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'owner',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  project_type TEXT NOT NULL DEFAULT '',
  project_size TEXT NOT NULL DEFAULT '',
  languages TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  locale TEXT NOT NULL DEFAULT 'ar',
  page_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new', -- new | contacted | won | archived
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);

CREATE TABLE IF NOT EXISTS blog_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  excerpt_ar TEXT NOT NULL DEFAULT '',
  excerpt_en TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft', -- draft | published
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  entity TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE SET NULL
);

INSERT OR IGNORE INTO site_settings (key, value) VALUES
  ('whatsapp', '201145237482'),
  ('phone_display', '+20 114 523 7482'),
  ('email', 'koura.software@gmail.com'),
  ('location_ar', 'محافظة الشرقية، مصر — تسليم داخل مصر وعن بُعد'),
  ('location_en', 'Sharqia Governorate, Egypt — on-site & remote'),
  ('announcement_ar', ''),
  ('announcement_en', ''),
  ('show_starting_prices', 'false');

INSERT OR IGNORE INTO blog_posts (slug, title_ar, title_en, excerpt_ar, excerpt_en, status, published_at) VALUES
  ('custom-software-egypt', 'تطوير أنظمة وبرمجيات مخصصة في مصر', 'Custom Software Development in Egypt', 'متى تحتاج شركتك إلى نظام مخصص بدلاً من الجداول والحلول الجاهزة.', 'When your business needs a custom system instead of spreadsheets.', 'published', '2026-12-23'),
  ('website-cost-egypt', 'تكلفة تصميم موقع إلكتروني في مصر', 'Website Design Cost in Egypt', 'العوامل التي تحدد تكلفة الموقع أو المتجر الإلكتروني.', 'What determines the cost of a website or online store in Egypt.', 'published', '2026-12-24'),
  ('gym-management-software', 'أفضل برنامج لإدارة الجيم', 'Gym Management Software Guide', 'المميزات الأساسية لإدارة الأعضاء والاشتراكات والحضور بـ QR.', 'Core features for members, subscriptions and QR check-in.', 'published', '2026-12-24');
