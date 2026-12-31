import { useLocation } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Seo } from '../components/Seo'
import { getRoute } from '../data/routes'

export function FounderPage() {
  return (
    <>
      <Seo title="محمد قوره، المدير التنفيذي في KOURA" description="تعرف على محمد قوره، المدير التنفيذي في KOURA." path="/ar/founder/" />
      <PageHero eyebrow="المدير التنفيذي · KOURA" title="محمد قوره" intro="طالب في المرحلة الثانوية العامة والمؤسس والمدير التنفيذي في KOURA، يبني ويطور المواقع والتطبيقات والأنظمة المخصصة للشركات." />
      <section className="py-16 md:py-24">
        <div className="container-koura grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <img src="/assets/img/founder.webp" alt="محمد قوره" className="aspect-[4/5] w-full object-cover" />
          <div className="article-copy">
            <h2>نحوّل الأفكار إلى حلول رقمية</h2>
            <p>يقود محمد قوره تطوير وتسليم منتجات KOURA، ويعمل على فهم الاحتياج، تصميم التجربة، اختيار التقنيات، والتنفيذ، ثم متابعة التسليم والدعم.</p>
            <p>من أبرز أعماله منصة Qoura لإدارة الصالات الرياضية، وموقع عيادة سمايل أب، ومنصة تعليمية للكيمياء بواجهة عربية وتجربة مناسبة للموبايل.</p>
          </div>
        </div>
      </section>
    </>
  )
}

export function LegalPage() {
  const location = useLocation()
  const route = getRoute(location.pathname)
  if (!route) return null
  const isPrivacy = location.pathname === '/ar/privacy/'
  return (
    <>
      <Seo title={route.title} description={route.description} path={location.pathname} />
      <PageHero eyebrow="معلومات قانونية · KOURA" title={route.heading} intro={route.intro} dark={false} />
      <article className="article-copy py-16">
        <div className="container-koura max-w-[800px]">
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
      </article>
    </>
  )
}
