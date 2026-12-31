import { useLocation } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Seo } from '../components/Seo'
import { getRoute } from '../data/routes'

export function LegalPage() {
  const location = useLocation()
  const isEnglish = location.pathname.startsWith('/en/')
  const arabicPath = isEnglish ? location.pathname.replace('/en/', '/ar/') : location.pathname
  const route = getRoute(arabicPath)
  if (!route) return null
  const isPrivacy = arabicPath === '/ar/privacy/'
  return (
    <>
      <Seo title={route.title} description={route.description} path={location.pathname} />
      <PageHero
        eyebrow={isEnglish ? 'Legal · KOURA' : 'معلومات قانونية · KOURA'}
        title={route.heading}
        intro={route.intro}
      />
      <article className="article-copy py-16">
        <div className="container-koura max-w-[820px]">
          <div className="glass-panel rounded-3xl p-7 md:p-12">
            {isPrivacy ? (
              <>
                <h2>البيانات التي تجمعها النماذج</h2>
                <p>قد يجمع الموقع الاسم ورقم الواتساب ونوع المشروع وحجم المشروع واللغات والتفاصيل التي يرسلها المستخدم، ويستخدمها للتواصل بخصوص الطلب.</p>
                <h2>حذف البيانات</h2>
                <p>يمكن طلب حذف بيانات التواصل عبر البريد الإلكتروني koura.software@gmail.com أو واتساب الشركة.</p>
              </>
            ) : (
              <>
                <h2>النطاق والعرض المكتوب</h2>
                <p>يبدأ العمل بعد الاتفاق على نطاق واضح يشمل الصفحات أو الشاشات والوظائف والتكاملات والمحتوى والمدة والسعر.</p>
                <h2>الدفع والتسليم والملكية</h2>
                <p>تكون الدفعات حسب مراحل التسليم المتفق عليها. عند التسليم تسلم ملكية المشروع والأصول والملفات حسب العرض المكتوب والاستضافة والنطاق باسم العميل.</p>
                <h2>التعديلات والدعم</h2>
                <p>التعديلات خارج النطاق المتفق عليه تتطلب عرضًا أو تقديرًا منفصلًا. الدعم بعد الإطلاق يكون شهريًا أو كعمل منفرد حسب الاتفاق.</p>
              </>
            )}
          </div>
        </div>
      </article>
    </>
  )
}
