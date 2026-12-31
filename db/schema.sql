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
  content_ar TEXT NOT NULL DEFAULT '',
  content_en TEXT NOT NULL DEFAULT '',
  cover_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft', -- draft | published
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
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
  tech TEXT NOT NULL DEFAULT '', -- comma-separated list
  status TEXT NOT NULL DEFAULT 'draft', -- draft | published
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_projects_status_order ON projects(status, sort_order, id DESC);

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
  ('announcement_ar', ''),
  ('show_starting_prices', 'false');

INSERT OR IGNORE INTO blog_posts (slug, title_ar, title_en, excerpt_ar, excerpt_en, content_ar, status, published_at) VALUES
  ('custom-software-egypt', 'إمتى تحتاج شركتك إلى نظام مخصص؟', '', 'متى يصبح القالب الجاهز غير مناسب لطريقة العمل اليومية؟', '', '', 'published', '2026-12-23'),
  ('website-cost-egypt', 'إيه اللي بيحدد تكلفة تصميم موقع شركة؟', '', 'نطاق الصفحات والوظائف والمحتوى والتكاملات والاختبارات.', '', '', 'published', '2026-12-24'),
  ('gym-management-software', 'إزاي تختار نظام إدارة الجيم المناسب؟', '', 'مقارنة عملية للأعضاء والاشتراكات والحضور والتقارير والعمل اليومي.', '', '', 'published', '2026-12-24');

INSERT OR IGNORE INTO projects (slug, name, name_en, category_ar, category_en, description_ar, description_en, image_url, live_url, tech, status, sort_order) VALUES
  ('smile-up', 'Smile Up', 'Smile Up', 'موقع عيادة أسنان', 'Dental clinic website', 'موقع لمراجعة خدمات العيادة وطلب حجز موعد أونلاين.', 'A clinic website for reviewing services and requesting appointments.', '/assets/img/up-72387215a06e.png', 'https://koura-dev.github.io/dent-one-clinic/', 'HTML, CSS, JavaScript, Firebase', 'published', 1),
  ('qoura', 'Qoura', 'Qoura', 'نظام إدارة صالات رياضية', 'Gym management system', 'برنامج لإدارة الأعضاء والاشتراكات والحضور والتقارير.', 'Software for members, subscriptions, attendance and reports.', '/assets/img/qoura-logo.webp', '/ar/qoura/', 'React Native, Expo, TypeScript', 'published', 2),
  ('chemistry-platform', 'منصة الكيمياء', 'Chemistry Platform', 'منصة تعليمية', 'Education platform', 'منصة دروس وامتحانات وواجبات للطلاب مع متابعة التقدم.', 'Lessons, assessments, assignments and student progress tracking.', '/assets/img/chemistry-platform-mobile.png', 'https://chemistry-lms-eta.vercel.app/', 'Web Platform, Arabic RTL', 'published', 3);
