import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Seo } from '../components/Seo'
import { Tilt3DCard } from '../components/Tilt3DCard'
import { getRoute } from '../data/routes'
import { InquiryForm } from '../features/inquiry/InquiryForm'
import { SitePageView, type SitePage } from './SitePageView'

const featureSets: Record<string, string[]> = {
  '/ar/web-development/': ['مواقع شركة واضحة', 'متاجر إلكترونية', 'محتوى قابل للتعديل', 'تحسين الهاتف والسرعة'],
  '/ar/mobile-apps/': ['تطبيقات أندرويد وآيفون', 'React Native من كود واحد', 'حسابات وطلبات وحجز', 'تسليم الكود المصدري'],
  '/ar/custom-software/': ['حجز ومواعيد', 'مخزون واشتراكات', 'فواتير ومتابعة', 'لوحات داخلية'],
  '/ar/gym-management-app/': ['بيانات الأعضاء', 'الاشتراكات والتنبيه', 'الحضور بـ QR', 'تقارير PDF'],
  '/ar/ui-ux-design/': ['دراسة المستخدم', 'تصميم المسارات', 'النظام البصري', 'شاشات عربية من اليمين'],
  '/ar/maintenance-support/': ['الإصلاحات والتحديثات', 'الإضافات الصغيرة', 'الاستضافة والنسخ', 'دعم شهري أو منفرد'],
  '/ar/educational-platform/': ['الفيديو والامتحانات', 'الواجبات والحلول', 'اشتراكات وترميز', 'تقارير أولياء الأمور'],
  '/ar/qoura/': ['الأعضاء والاشتراكات', 'تسجيل QR', 'يعمل بدون إنترنت', 'نسخ Google Drive'],
}

export function GenericPage() {
  const location = useLocation()
  const isEnglish = location.pathname.startsWith('/en/')
  const [sitePage, setSitePage] = useState<SitePage | null>(() => {
    if (typeof window === 'undefined') return null
    const embedded = (window as unknown as { __KOURA_PAGE__?: SitePage }).__KOURA_PAGE__
    if (!embedded) return null
    const slug = location.pathname.replace(/^\/ar\//, '').replace(/\/$/, '')
    return embedded.slug === slug ? embedded : null
  })

  // A page he created in the admin wins over the built-in generic copy.
  useEffect(() => {
    if (isEnglish) {
      setSitePage(null)
      return
    }
    const slug = location.pathname.replace(/^\/ar\//, '').replace(/\/$/, '')
    if (!slug) return
    let active = true
    fetch(`/api/public/pages/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { page?: SitePage } | null) => {
        if (active && data?.page) setSitePage(data.page)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [location.pathname, isEnglish])

  if (sitePage) return <SitePageView page={sitePage} />
  const arabicPath = isEnglish ? location.pathname.replace('/en/', '/ar/') : location.pathname
  const route = getRoute(arabicPath) ?? getRoute('/ar/')
  const englishRoute = isEnglish && route ? {
    ...route,
    path: location.pathname,
    title: route.title.replace(/شركة برمجة في مصر/, 'Software Company in Egypt'),
    description: 'KOURA provides website development, application development and custom software services in Egypt.',
    heading: route.heading,
    intro: 'We plan, design and build clear digital systems around business requirements.',
  } : route
  if (!englishRoute) return null
  const features = featureSets[arabicPath] ?? (isEnglish
    ? ['Requirements', 'Experience design', 'Implementation', 'Launch & support']
    : ['فهم المتطلب', 'تصميم التجربة', 'التنفيذ والاختبار', 'الإطلاق والدعم'])
  const jsonLd = {
    '@type': 'Service',
    name: englishRoute.title,
    description: englishRoute.description,
    url: `https://koura.top${location.pathname}`,
    provider: { '@id': 'https://koura.top/#organization' },
    areaServed: 'EG',
    inLanguage: isEnglish ? 'en' : 'ar',
  }

  return (
    <>
      <Seo title={englishRoute.title} description={englishRoute.description} path={location.pathname} jsonLd={jsonLd} />
      <PageHero eyebrow="KOURA · حلول البرمجيات" title={englishRoute.heading} intro={englishRoute.intro} />
      <section className="py-16 md:py-24">
        <div className="container-koura grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-orange-400">
              {isEnglish ? 'Clear scope' : 'نطاق واضح'}
            </p>
            <h2 className="display-font gradient-text text-balance text-3xl font-extrabold leading-relaxed md:text-5xl">
              {isEnglish
                ? 'A system shaped around real operations, not a bloated template.'
                : 'حل مبني على استخدامك الحقيقي، لا قالب جاهز متضخم.'}
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {features.map((feature, index) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ delay: index * 0.06 }}
                >
                  <Tilt3DCard className="glass-panel h-full rounded-2xl p-6">
                    <div className="tilt-3d-inner">
                      <span className="gradient-text-orange text-xs font-black">0{index + 1}</span>
                      <h3 className="mt-3 text-lg font-extrabold text-white">{feature}</h3>
                    </div>
                  </Tilt3DCard>
                </motion.div>
              ))}
            </div>
          </div>
          <InquiryForm />
        </div>
      </section>
    </>
  )
}
