import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8')
const serverModule = await import(pathToFileURL(path.join(root, 'dist-server', 'entry-server.js')).href)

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
  ['/ar/founder/', 'محمد قوره، المدير التنفيذي في KOURA', 'تعرف على محمد قوره، المدير التنفيذي في KOURA.'],
  ['/ar/blog/', 'مدونة KOURA | البرمجيات والمواقع للشركات في مصر', 'مقالات عملية من KOURA عن البرمجيات والمواقع وتطبيقات الأعمال.'],
  ['/ar/blog/custom-software-egypt/', 'ليه شركتك في مصر ممكن تحتاج نظام مخصص؟ | KOURA', 'دليل عملي لاختيار القالب الجاهز أو النظام المخصص للشركة.'],
  ['/ar/blog/gym-management-software/', 'برنامج إدارة جيم في مصر: إزاي تختار النظام؟ | KOURA', 'دليل عملي لاختيار برنامج إدارة جيم مناسب.'],
  ['/ar/blog/website-cost-egypt/', 'تكلفة تصميم موقع شركة في مصر | KOURA', 'شرح عوامل تكلفة موقع الشركة من النطاق والتصميم والتكاملات والاختبار.'],
  ['/ar/privacy/', 'سياسة الخصوصية لموقع koura.top | KOURA', 'بيانات استخدام موقع KOURA عند إرسال طلبات التواصل.'],
  ['/ar/terms/', 'شروط التعاقد مع KOURA | خدمات البرمجيات في مصر', 'شروط التعاقد للخدمات البرمجية وعرض الأسعار والتسليم والملكية والدعم.'],
  ['/ar/services/', 'خدمات KOURA | المواقع والتطبيقات والأنظمة المخصصة', 'خدمات تطوير المواقع والتطبيقات والبرمجيات والأنظمة المخصصة للشركات في مصر.'],
  ['/ar/work/', 'أعمال KOURA | مشاريع ومنتجات برمجية', 'عرض الأعمال والمنتجات البرمجية المبنية من قبل KOURA.'],
  ['/ar/about/', 'من نحن | KOURA', 'تعرف على KOURA، شركة البرمجيات المصرية التي يقودها محمد قوره.'],
  ['/ar/contact/', 'تواصل مع KOURA | ابدأ مشروعك', 'ناقش مشروع موقع أو تطبيق أو نظام مخصص مع KOURA.'],
  ['/en/', 'KOURA | Software Solutions in Egypt', 'KOURA designs and develops websites, applications and custom software in Egypt.'],
  ['/en/services/', 'Services | KOURA', 'Website development, application development, custom software and business systems.'],
  ['/en/work/', 'Work | KOURA', 'Selected projects and digital products built by KOURA.'],
  ['/en/about/', 'About KOURA | Software Development Company', 'About KOURA, an Egyptian software development company led by Mohammed Koura.'],
  ['/en/contact/', 'Contact KOURA | Start a Project', 'Discuss a website, application or custom software project with KOURA.'],
]

for (const [route, title, description] of routes) {
  const appHtml = serverModule.render(route)
  const canonical = `https://koura.top${route}`
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="ar_EG">`,
    `<meta property="og:image" content="https://koura.top/assets/img/og.png">`,
    `<meta property="og:url" content="${canonical}">`,
    `<link rel="canonical" href="${canonical}">`,
    `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonical,
      inLanguage: 'ar',
    })}</script>`,
  ].join('\n')

  const html = template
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

console.log(`Prerendered ${routes.length} Arabic routes`)
