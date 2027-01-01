import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8')
const serverModule = await import(pathToFileURL(path.join(root, 'dist-server', 'entry-server.js')).href)

const SITE_URL = 'https://koura.top'
const OG_IMAGE = `${SITE_URL}/assets/img/og.png`

const routes = [
  ['/ar/', 'شركة برمجة في مصر | تصميم مواقع وتطبيقات ومنصات - KOURA', 'KOURA شركة برمجة في مصر تطور مواقع الشركات والمتاجر الإلكترونية وتطبيقات الجوال والمنصات والأنظمة المخصصة.'],
  ['/ar/web-development/', 'تصميم مواقع ومتاجر إلكترونية في مصر | KOURA', 'تصميم وتطوير مواقع الشركات والمتاجر الإلكترونية في مصر باللغة العربية.'],
  ['/ar/mobile-apps/', 'تطوير تطبيقات أندرويد وآيفون في مصر | KOURA', 'تصميم وتطوير تطبيقات موبايل للشركات في مصر باستخدام React Native.'],
  ['/ar/custom-software/', 'برمجة أنظمة إدارة مخصصة في مصر | KOURA', 'برمجة أنظمة حجز ومخزون واشتراكات وإدارة مخصصة للشركات في مصر.'],
  ['/ar/gym-management-app/', 'برمجة نظام إدارة جيم مخصص في مصر | KOURA', 'أنظمة إدارة مخصصة للصالات الرياضية في مصر.'],
  ['/ar/ui-ux-design/', 'تصميم واجهات وتجربة المستخدم في مصر | KOURA', 'تصميم واجهات وتجربة استخدام للمواقع والتطبيقات في مصر.'],
  ['/ar/maintenance-support/', 'صيانة المواقع والتطبيقات والدعم بعد الإطلاق في مصر | KOURA', 'تحديثات وإصلاحات وإضافات صغيرة للمواقع والتطبيقات بعد الإطلاق.'],
  ['/ar/educational-platform/', 'تصميم منصة تعليمية للمدرسين في مصر | KOURA', 'منصات دروس أونلاين للمدرسين والسناتر في مصر.'],
  ['/ar/qoura/', 'برنامج إدارة جيم في مصر | Qoura من KOURA', 'برنامج لإدارة الجيم والصالات الرياضية يعمل بدون إنترنت.'],
  ['/ar/blog/', 'مدونة KOURA | البرمجيات والمواقع للشركات في مصر', 'مقالات عملية من KOURA عن البرمجيات والمواقع وتطبيقات الأعمال.'],
  ['/ar/founder/', 'محمد قوره، المدير التنفيذي في KOURA | برمجيات في مصر', 'تعرف على محمد قوره، المدير التنفيذي في KOURA، شركة البرمجيات المصرية التي تبني المواقع والتطبيقات والأنظمة المخصصة.'],
  ['/ar/privacy/', 'سياسة الخصوصية لموقع koura.top | KOURA', 'بيانات استخدام موقع KOURA عند إرسال طلبات التواصل.'],
  ['/ar/terms/', 'شروط التعاقد مع KOURA | خدمات البرمجيات في مصر', 'شروط التعاقد للخدمات البرمجية وعرض الأسعار والتسليم والملكية والدعم.'],
  ['/ar/services/', 'خدمات KOURA | المواقع والتطبيقات والأنظمة المخصصة', 'خدمات تطوير المواقع والتطبيقات والبرمجيات والأنظمة المخصصة للشركات في مصر.'],
  ['/ar/work/', 'أعمال KOURA | مشاريع ومنتجات برمجية', 'عرض الأعمال والمنتجات البرمجية المبنية من قبل KOURA.'],
  ['/ar/about/', 'من نحن | KOURA', 'تعرف على KOURA، شركة برمجيات مصرية متخصصة في تطوير المواقع والتطبيقات والأنظمة المخصصة.'],
  ['/ar/contact/', 'تواصل مع KOURA | ابدأ مشروعك', 'ناقش مشروع موقع أو تطبيق أو نظام مخصص مع KOURA.'],
  ['/en/', 'KOURA | Software Solutions in Egypt', 'KOURA designs and develops websites, applications and custom software in Egypt.'],
  ['/en/services/', 'Services | KOURA', 'Website development, application development, custom software and business systems.'],
  ['/en/work/', 'Work | KOURA', 'Selected projects and digital products built by KOURA.'],
  ['/en/about/', 'About KOURA | Software Development Company', 'About KOURA, an Egyptian software engineering studio building modern websites, applications and custom business systems.'],
  ['/en/contact/', 'Contact KOURA | Start a Project', 'Discuss a website, application or custom software project with KOURA.'],
  ['/en/blog/', 'Insights | KOURA', 'Practical articles on websites, mobile apps and custom business software in Egypt.'],
]

// Articles come from the live database so a post written in the admin gets a real
// prerendered page and a sitemap entry at the next build, instead of a 404.
const FALLBACK_ARTICLES = [
  ['/ar/blog/custom-software-egypt/', 'ليه شركتك في مصر ممكن تحتاج نظام مخصص؟ | KOURA', 'دليل عملي لاختيار القالب الجاهز أو النظام المخصص للشركة.'],
  ['/ar/blog/gym-management-software/', 'برنامج إدارة جيم في مصر: إزاي تختار النظام؟ | KOURA', 'دليل عملي لاختيار برنامج إدارة جيم مناسب.'],
  ['/ar/blog/website-cost-egypt/', 'تكلفة تصميم موقع شركة في مصر | KOURA', 'شرح عوامل تكلفة موقع الشركة من النطاق والتصميم والتكاملات والاختبار.'],
]

let dbPosts = []
try {
  const apiBase = process.env.KOURA_API || SITE_URL
  const res = await fetch(`${apiBase}/api/public/posts`, { headers: { accept: 'application/json' } })
  if (res.ok) {
    const data = await res.json()
    dbPosts = (data.posts || []).filter((post) => post && post.slug && post.title_ar)
  } else {
    console.warn(`Posts API returned ${res.status}; using the static article list.`)
  }
} catch (error) {
  console.warn('Could not reach the posts API; using the static article list.', error.message)
}

// The list endpoint leaves the body out, so pull each post's full record.
if (dbPosts.length) {
  const apiBase = process.env.KOURA_API || SITE_URL
  dbPosts = await Promise.all(
    dbPosts.map(async (post) => {
      try {
        const res = await fetch(`${apiBase}/api/public/posts/${encodeURIComponent(post.slug)}`, {
          headers: { accept: 'application/json' },
        })
        if (!res.ok) return post
        const data = await res.json()
        return data.post ? { ...post, ...data.post } : post
      } catch {
        return post
      }
    }),
  )
}

if (!dbPosts.length) {
  routes.push(...FALLBACK_ARTICLES)
} else {
  for (const post of dbPosts) {
    routes.push([
      `/ar/blog/${post.slug}/`,
      `${post.title_ar} | KOURA`,
      (post.excerpt_ar || post.title_ar || '').slice(0, 200),
    ])
  }
}

// Site pages written in the admin, so they get real HTML and a sitemap entry.
let sitePages = []
try {
  const res = await fetch(`${process.env.KOURA_API || SITE_URL}/api/public/pages`, {
    headers: { accept: 'application/json' },
  })
  if (res.ok) {
    const data = await res.json()
    const apiBase = process.env.KOURA_API || SITE_URL
    sitePages = await Promise.all(
      (data.pages || [])
        .filter((page) => page && page.slug && page.title_ar)
        .map(async (page) => {
          try {
            const detail = await fetch(`${apiBase}/api/public/pages/${encodeURIComponent(page.slug)}`, {
              headers: { accept: 'application/json' },
            })
            if (!detail.ok) return page
            const body = await detail.json()
            return body.page ? { ...page, ...body.page } : page
          } catch {
            return page
          }
        }),
    )
    for (const page of sitePages) {
      routes.push([`/ar/${page.slug}/`, `${page.title_ar} | KOURA`, (page.description_ar || page.title_ar).slice(0, 200)])
    }
  }
} catch (error) {
  console.warn('Could not load site pages; they will still render from the API.', error.message)
}

const pageByRoute = new Map(sitePages.map((page) => [`/ar/${page.slug}/`, page]))

// SEO overrides saved in the admin win over the built-in copy for that route.
let seoOverrides = {}
try {
  const res = await fetch(`${process.env.KOURA_API || SITE_URL}/api/public/seo`, {
    headers: { accept: 'application/json' },
  })
  if (res.ok) {
    const data = await res.json()
    for (const row of data.seo || []) {
      if (row && row.path) seoOverrides[row.path] = { title: row.title || '', description: row.description || '' }
    }
  }
} catch (error) {
  console.warn('Could not load SEO overrides.', error.message)
}

const postByRoute = new Map(dbPosts.map((post) => [`/ar/blog/${post.slug}/`, post]))

for (const [route, baseTitle, baseDescription] of routes) {
  const override = seoOverrides[route]
  const title = override && override.title ? override.title : baseTitle
  const description = override && override.description ? override.description : baseDescription
  const isEn = route.startsWith('/en/')
  const post = postByRoute.get(route) || null
  const appHtml = serverModule.render(route, post)
  const sitePage = pageByRoute.get(route) || null
  const seed = [
    post ? `<script>window.__KOURA_POST__=${JSON.stringify(post).replace(/</g, '\\u003c')}</script>` : '',
    sitePage ? `<script>window.__KOURA_PAGE__=${JSON.stringify(sitePage).replace(/</g, '\\u003c')}</script>` : '',
    override ? `<script>window.__KOURA_SEO__=${JSON.stringify(override).replace(/</g, '\\u003c')}</script>` : '',
  ].join('')
  const canonical = `${SITE_URL}${route}`
  const arUrl = `${SITE_URL}${isEn ? route.replace(/^\/en\//, '/ar/') : route}`
  const enUrl = `${SITE_URL}${isEn ? route : route.replace(/^\/ar\//, '/en/')}`
  const isArticle = route.includes('/blog/') && route !== '/ar/blog/' && route !== '/en/blog/'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'KOURA',
        alternateName: 'قوره للبرمجيات',
        url: SITE_URL,
        logo: `${SITE_URL}/icons/icon-512.png`,
        image: OG_IMAGE,
        telephone: '+201145237482',
        email: 'koura.software@gmail.com',
        areaServed: 'EG',
        sameAs: [
          'https://www.facebook.com/share/1Dnbn1jvce/',
          'https://www.linkedin.com/in/mohmed-koura-56662b423',
          'https://www.instagram.com/kourasoftware',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'KOURA',
        inLanguage: isEn ? 'en' : 'ar',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': isArticle ? 'Article' : 'WebPage',
        name: title,
        headline: title,
        description,
        url: canonical,
        inLanguage: isEn ? 'en' : 'ar',
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
    ],
  }

  const head = [
    `<meta name="description" content="${description}">`,
    `<meta name="keywords" content="${isEn ? 'software company Egypt, web development Egypt, mobile apps, custom software, UI UX design, KOURA' : 'شركة برمجة في مصر, تصميم مواقع في مصر, تطوير تطبيقات, برمجة أنظمة مخصصة, منصة تعليمية, برنامج إدارة جيم, KOURA'}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:type" content="${isArticle ? 'article' : 'website'}">`,
    `<meta property="og:locale" content="${isEn ? 'en_US' : 'ar_EG'}">`,
    `<meta property="og:locale:alternate" content="${isEn ? 'ar_EG' : 'en_US'}">`,
    `<meta property="og:image" content="${OG_IMAGE}">`,
    `<meta property="og:image:alt" content="${title}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${OG_IMAGE}">`,
    `<link rel="canonical" href="${canonical}">`,
    `<link rel="alternate" hreflang="ar" href="${arUrl}">`,
    `<link rel="alternate" hreflang="x-default" href="${arUrl}">`,
  ].join('\n')

  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace('<!--app-html-->', `${seed}${appHtml}`)
    .replace('</head>', `${head}\n</head>`)

  const output = path.join(dist, route)
  await fs.mkdir(output, { recursive: true })
  await fs.writeFile(path.join(output, 'index.html'), html)
}

await fs.copyFile(path.join(root, '..', '_worker.js'), path.join(dist, '_worker.js'))
await fs.copyFile(path.join(root, '..', '_headers'), path.join(dist, '_headers'))
await fs.copyFile(path.join(root, '..', '_redirects'), path.join(dist, '_redirects'))
await fs.mkdir(path.join(dist, 'admin'), { recursive: true })
// The admin panel is noindex and needs no ad loader.
const adminHtml = template.replace(/\s*<script async src="https:\/\/pagead2\.googlesyndication\.com[^>]*><\/script>/, '')
await fs.writeFile(path.join(dist, 'admin', 'index.html'), adminHtml)

// Sitemap built from the same list as the pages, so it cannot drift from what exists.
const today = new Date().toISOString().slice(0, 10)
const sitemapEntries = routes
  .filter(([route]) => !route.startsWith('/en/'))
  .map(([route]) => {
    const post = postByRoute.get(route)
    const lastmod = post?.published_at || today
    const priority = route === '/ar/' ? '1.0' : post ? '0.7' : '0.8'
    return `  <url><loc>${SITE_URL}${route}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>${priority}</priority></url>`
  })
await fs.writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n')}\n</urlset>\n`,
)

console.log(`Prerendered ${routes.length} routes with full SEO & JSON-LD`)
console.log(`Sitemap: ${sitemapEntries.length} URLs (${dbPosts.length} articles from the database)`)
