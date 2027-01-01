import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { Seo } from '../components/Seo'
import { Tilt3DCard } from '../components/Tilt3DCard'
import { ArticleAdSlot } from '../components/ArticleAdSlot'

const defaultArticles = [
  { title: 'إمتى تحتاج شركتك إلى نظام مخصص؟', summary: 'متى يصبح القالب الجاهز غير مناسب لطريقة العمل اليومية؟', to: '/ar/blog/custom-software-egypt/' },
  { title: 'إزاي تختار نظام إدارة الجيم المناسب؟', summary: 'مقارنة عملية للأعضاء والاشتراكات والحضور والتقارير والعمل اليومي.', to: '/ar/blog/gym-management-software/' },
  { title: 'إيه اللي بيحدد تكلفة تصميم موقع شركة؟', summary: 'نطاق الصفحات والوظائف والمحتوى والتكاملات والاختبارات.', to: '/ar/blog/website-cost-egypt/' },
]

export function BlogIndexPage() {
  const [articles, setArticles] = useState<Array<{ title: string; summary: string; to: string; cover?: string }>>(defaultArticles)

  useEffect(() => {
    fetch('/api/public/posts')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { posts?: Array<{ slug: string; title_ar: string; excerpt_ar?: string; cover_url?: string }> } | null) => {
        if (!data?.posts?.length) return
        setArticles(
          data.posts.map((p) => ({
            title: p.title_ar,
            summary: p.excerpt_ar || '',
            cover: p.cover_url || '',
            to: `/ar/blog/${p.slug}/`,
          })),
        )
      })
      .catch(() => undefined)
  }, [])

  return (
    <>
      <Seo title="مدونة KOURA | البرمجيات والمواقع للشركات في مصر" description="مقالات عملية من KOURA عن البرمجيات والمواقع وتطبيقات الأعمال." path="/ar/blog/" />
      <PageHero eyebrow="المدونة · KOURA" title="مقالات تفيد قرارك قبل التنفيذ" intro="معلومات عملية تساعدك على فهم نطاق المشروع والخيارات التقنية والتكلفة والاحتياجات اليومية." />
      <section className="py-16 md:py-24">
        <div className="container-koura grid gap-6 md:grid-cols-3">
          {articles.map((article, index) => (
            <motion.div
              key={article.to}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
            >
              <Tilt3DCard className="glass-panel h-full rounded-3xl p-7">
                <Link to={article.to} className="tilt-3d-inner flex h-full flex-col">
                  {article.cover ? (
                    <img
                      src={article.cover}
                      alt={article.title}
                      width={1200}
                      height={630}
                      loading="lazy"
                      className="mb-5 aspect-[1200/630] w-full rounded-2xl object-cover"
                    />
                  ) : null}
                  <span className="gradient-text-orange text-xs font-black">0{index + 1}</span>
                  <h2 className="mt-5 text-2xl font-extrabold leading-relaxed text-white">{article.title}</h2>
                  <p className="mt-4 flex-1 leading-8 text-stone-300">{article.summary}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-orange-300">
                    اقرأ المقال <ArrowLeft size={16} />
                  </span>
                </Link>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  )
}

const articleCopy: Record<string, { title: string; sections: [string, string][] }> = {
  '/ar/blog/custom-software-egypt/': {
    title: 'إمتى تحتاج شركتك إلى نظام مخصص؟',
    sections: [
      ['ابدأ من طريقة العمل', 'إذا كان القالب يحقق الهدف من غير تغييرات متكررة، فقد يكفي. أما إذا كان فريقك يضطر لتجاوز الخطوات أو إدخال البيانات يدويًا، فالنظام المخصص يستحق الدراسة.'],
      ['قارن التكلفة بالتكرار', 'النظام المخصص يفيد عندما تستمر البيانات والعمليات وتتكرر كل يوم. الحجز والمخزون والاشتراكات واللوحات الداخلية أمثلة واضحة.'],
      ['ثبّت نطاق المرحلة الأولى', 'لا تبدأ بكل المميزات دفعة واحدة. ابدأ بالمشكلة الأكثر تكرارًا، وقس أثرها، ثم أضف التطوير بعد الإطلاق.'],
    ],
  },
  '/ar/blog/gym-management-software/': {
    title: 'إزاي تختار نظام إدارة الجيم المناسب؟',
    sections: [
      ['بيانات الأعضاء والاشتراكات', 'تأكد أن النظام يدعم السجلات والتنبيهات وتجديد الاشتراكات بطريقة واضحة ومناسبة لفريق الاستقبال.'],
      ['الحضور والتقرير اليومي', 'تسجيل الحضور والتقارير والتصفية حسب الفرع أو الموظف أو الفترة مسار مهم عند اتخاذ قرارك.'],
      ['العمل عند انقطاع الإنترنت', 'إذا كانت الصالة تتعامل مع اتصال غير ثابت، اطلب شرحًا واضحًا للتشغيل المحلي والمزامنة والنسخ الاحتياطي.'],
    ],
  },
  '/ar/blog/website-cost-egypt/': {
    title: 'إيه اللي بيحدد تكلفة تصميم موقع شركة؟',
    sections: [
      ['الهدف ونطاق الصفحات', 'عدد الصفحات مهم، لكن الوظيفة التي تنجزها كل صفحة أهم. قارن الطلبات والوظائف والتكاملات قبل المقارنة بالسعر.'],
      ['التصميم والمحتوى', 'الهوية الجاهزة والمحتوى المكتمل يختلفان عن مشروع يحتاج كتابة وترجمة وتصميمًا بصريًا وتجهيز صور.'],
      ['الدعم والملكية والاختبار', 'في العرض المكتوب وضّح الاستضافة والدومين والملكية والاختبارات والدعم بعد الإطلاق حتى لا يكون السعر ناقصًا أو مضللًا.'],
    ],
  },
}

export function parseContentBlocks(raw: string): Array<{ kind: 'h2' | 'p'; text: string }> {
  return raw
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) =>
      block.startsWith('## ')
        ? { kind: 'h2', text: block.slice(3).trim() }
        : { kind: 'p', text: block },
    )
}

export type DynamicPost = {
  slug?: string
  title_ar: string
  excerpt_ar?: string
  content_ar?: string
  cover_url?: string
}

// The prerender step knows the post before it renders, so it hands it in here.
// The same object is embedded in the HTML, which keeps hydration identical.
let prerenderSeed: DynamicPost | null = null

export function setPrerenderPost(post: DynamicPost | null) {
  prerenderSeed = post
}

function initialPost(slug?: string): DynamicPost | null {
  if (prerenderSeed && (!prerenderSeed.slug || prerenderSeed.slug === slug)) return prerenderSeed
  if (typeof window === 'undefined') return null
  const embedded = (window as unknown as { __KOURA_POST__?: DynamicPost }).__KOURA_POST__
  if (embedded && (!embedded.slug || embedded.slug === slug)) return embedded
  return null
}

// A bare URL in an article body should be a link, not text he has to copy.
// Markdown links win where they exist, so nothing gets wrapped twice.
const LINK_PATTERN = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s<>"']+)/g

function isInternalLink(href: string) {
  try {
    const host = new URL(href).hostname
    return host === 'koura.top' || host.endsWith('.koura.top')
  } catch {
    return false
  }
}

export function renderLinkedText(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let cursor = 0
  LINK_PATTERN.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = LINK_PATTERN.exec(text)) !== null) {
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index))
    const label = match[1]
    const raw = (match[2] || match[3] || '').trim()
    const href = match[2] ? raw : raw.replace(/[.,;:!?)\]]+$/, '')
    const internal = isInternalLink(href)
    nodes.push(
      <a
        key={`${match.index}-${href}`}
        href={href}
        className="article-link text-orange-300 underline decoration-orange-300/50 underline-offset-4 transition hover:text-orange-200"
        style={{ overflowWrap: 'anywhere' }}
        {...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
      >
        {label || href}
      </a>,
    )
    if (!match[2] && raw.length > href.length) nodes.push(raw.slice(href.length))
    cursor = match.index + match[0].length
  }
  if (cursor < text.length) nodes.push(text.slice(cursor))
  return nodes
}

export function BlogArticlePage() {
  const location = useLocation()
  const { slug } = useParams()
  const staticArticle = articleCopy[location.pathname]
  const [dynamicPost, setDynamicPost] = useState<DynamicPost | null>(() => initialPost(slug))
  const [loaded, setLoaded] = useState(Boolean(staticArticle) || Boolean(initialPost(slug)))

  useEffect(() => {
    if (!slug) return
    // One view per article per browser session.
    try {
      const key = `koura-view-${slug}`
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1')
        fetch('/api/views', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ slug }),
        }).catch(() => undefined)
      }
    } catch {
      /* private mode: skip counting */
    }
    fetch(`/api/public/posts/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { post?: { title_ar: string; excerpt_ar?: string; content_ar?: string; cover_url?: string } } | null) => {
        if (data?.post) setDynamicPost(data.post)
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true))
  }, [slug])

  if (!staticArticle && !dynamicPost) {
    if (!loaded) return null
    return (
      <section className="py-24 text-center text-white">
        <div className="container-koura max-w-xl">
          <h1 className="display-font text-3xl font-extrabold">المقال غير موجود</h1>
          <Link to="/ar/blog/" className="koura-secondary mt-8">العودة للمدونة</Link>
        </div>
      </section>
    )
  }

  const title = dynamicPost?.content_ar ? dynamicPost.title_ar : (staticArticle?.title || dynamicPost?.title_ar || '')
  const intro = dynamicPost?.excerpt_ar || staticArticle?.sections[0]?.[1] || ''
  const blocks = dynamicPost?.content_ar ? parseContentBlocks(dynamicPost.content_ar) : null

  return (
    <>
      <Seo
        title={`${title} | KOURA`}
        description={intro}
        path={location.pathname}
        type="article"
        jsonLd={{
          '@type': 'Article',
          headline: title,
          description: intro,
          author: { '@id': 'https://koura.top/#organization' },
          publisher: { '@id': 'https://koura.top/#organization' },
          mainEntityOfPage: `https://koura.top${location.pathname}`,
          inLanguage: 'ar',
        }}
      />
      <PageHero eyebrow="مدونة KOURA" title={title} intro={intro} />
      <article className="article-copy py-16">
        <div className="container-koura max-w-[820px]">
          <div className="glass-panel rounded-3xl p-7 md:p-12">
            {dynamicPost?.cover_url && (
              <img src={dynamicPost.cover_url} alt={title} className="mb-8 max-h-96 w-full rounded-2xl object-cover" />
            )}
            {blocks
              ? blocks.map((block, idx) => (
                  <Fragment key={idx}>
                    {block.kind === 'h2' ? <h2>{block.text}</h2> : <p>{renderLinkedText(block.text)}</p>}
                    {idx === 2 && <ArticleAdSlot />}
                  </Fragment>
                ))
              : staticArticle?.sections.map(([heading, text], index) => (
                  <section key={heading}>
                    <h2>{heading}</h2>
                    <p>{renderLinkedText(text)}</p>
                    {index === 0 && <ArticleAdSlot />}
                  </section>
                ))}
            <Link to="/ar/blog/" className="koura-secondary mt-8">العودة للمدونة</Link>
          </div>
        </div>
      </article>
    </>
  )
}
