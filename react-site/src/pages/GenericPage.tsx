import { motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Seo } from '../components/Seo'
import { getRoute } from '../data/routes'
import { InquiryForm } from '../features/inquiry/InquiryForm'

const featureSets: Record<string, string[]> = {
  '/ar/web-development/': ['مواقع شركة واضحة', 'متاجر إلكترونية', 'محتوى قابل للتعديل', 'تحسين الهاتف والسرعة'],
  '/ar/mobile-apps/': ['تطبيقات أندرويد وآيفون', 'React Native من كود واحد', 'حسابات وطلبات وحجز', 'تسليم الكود المصدري'],
  '/ar/custom-software/': ['حجز ومواعيد', 'مخزون واشتراكات', 'فواتير ومتابعة', 'لوحات داخلية'],
  '/ar/gym-management-app/': ['بيانات الأعضاء', 'الاشتراكات والتنبيه', 'الحضور بـ QR', 'تقارير PDF'],
  '/ar/ui-ux-design/': ['دراسة المستخدم', 'تصميم المسارات', 'النظام البصري', 'شاشات عربية من اليمين'],
  '/ar/maintenance-support/': ['الإصلاحات والتحديثات', 'الإضافات الصغيرة', 'الاستضافة والنسخ', 'دعم شهري أو منفرد'],
  '/ar/educational-platform/': ['الفيديو والامتحانات', 'الواجبات والحلول', 'اشتراكات وترميز', 'تقارير أولياء الأمور'],
  '/ar/qoura/': ['الأعضاء والاشتراكات', 'تسجيل QR', 'يعمل بدون إنترنت', 'نسخ Google Drive'],
  '/ar/founder/': ['قيادة المنتج', 'التطوير والتصميم', 'بناء أنظمة مخصصة', 'الدعم بعد التسليم'],
}

export function GenericPage() {
  const location = useLocation()
  const route = getRoute(location.pathname) ?? getRoute('/ar/')
  if (!route) return null
  const features = featureSets[location.pathname] ?? ['فهم المتطلب', 'تصميم التجربة', 'التنفيذ والاختبار', 'الإطلاق والدعم']
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: route.title,
    description: route.description,
    url: `https://koura.top${location.pathname}`,
    inLanguage: 'ar',
  }

  return (
    <>
      <Seo title={route.title} description={route.description} path={location.pathname} jsonLd={jsonLd} />
      <PageHero eyebrow="KOURA · حلول البرمجيات" title={route.heading} intro={route.intro} />
      <section className="py-16 md:py-24">
        <div className="container-koura grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="mb-3 text-sm font-bold text-koura-orange">نطاق واضح</p>
            <h2 className="text-balance text-3xl font-extrabold leading-relaxed md:text-5xl">حل مبني على استخدامك الحقيقي، لا قالب جاهز متضخم.</h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {features.map((feature, index) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ delay: index * 0.06 }}
                  className="border border-[#e4e7ec] p-5"
                >
                  <span className="text-koura-orange">0{index + 1}</span>
                  <h3 className="mt-3 font-extrabold">{feature}</h3>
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
