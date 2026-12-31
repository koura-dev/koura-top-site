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
  ['/ar/blog/custom-software-egypt/', 'ليه شركتك في مصر ممكن تحتاج نظام مخصص؟ | KOURA', 'دليل عملي لاختيار القالب الجاهز أو النظام المخصص للشركة.'],
  ['/ar/blog/gym-management-software/', 'برنامج إدارة جيم في مصر: إزاي تختار النظام؟ | KOURA', 'دليل عملي لاختيار برنامج إدارة جيم مناسب.'],
  ['/ar/blog/website-cost-egypt/', 'تكلفة تصميم موقع شركة في مصر | KOURA', 'شرح عوامل تكلفة موقع الشركة من النطاق والتصميم والتكاملات والاختبار.'],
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

for (const [route, title, description] of routes) {
  const isEn = route.startsWith('/en/')
  const appHtml = serverModule.render(route)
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
    `<link rel="alternate" hreflang="en" href="${enUrl}">`,
    `<link rel="alternate" hreflang="x-default" href="${arUrl}">`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
  ].join('\n')

  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace('<!--app-html-->', appHtml)
    .replace('</head>', `${head}\n</head>`)

  const output = path.join(dist, route)
  await fs.mkdir(output, { recursive: true })
  await fs.writeFile(path.join(output, 'index.html'), html)
}

await fs.copyFile(path.join(root, '..', '_worker.js'), path.join(dist, '_worker.js'))
await fs.copyFile(path.join(root, '..', '_headers'), path.join(dist, '_headers'))
await fs.copyFile(path.join(root, '..', '_redirects'), path.join(dist, '_redirects'))
await fs.mkdir(path.join(dist, 'admin'), { recursive: true })
await fs.writeFile(path.join(dist, 'admin', 'index.html'), template)

console.log(`Prerendered ${routes.length} routes with full SEO & JSON-LD`)
