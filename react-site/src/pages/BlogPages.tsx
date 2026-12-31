import { Link, useLocation } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Seo } from '../components/Seo'

const articles = [
  { title: 'إمتى تحتاج شركتك إلى نظام مخصص؟', summary: 'متى يصبح القالب الجاهز غير مناسب لطريقة العمل اليومية؟', to: '/ar/blog/custom-software-egypt/' },
  { title: 'إزاي تختار نظام إدارة الجيم المناسب؟', summary: 'مقارنة عملية للأعضاء والاشتراكات والحضور والتقارير والعمل اليومي.', to: '/ar/blog/gym-management-software/' },
  { title: 'إيه اللي بيحدد تكلفة تصميم موقع شركة؟', summary: 'نطاق الصفحات والوظائف والمحتوى والتكاملات والاختبارات.', to: '/ar/blog/website-cost-egypt/' },
]

export function BlogIndexPage() {
  return (
    <>
      <Seo title="مدونة KOURA | البرمجيات والمواقع للشركات في مصر" description="مقالات عملية من KOURA عن البرمجيات والمواقع وتطبيقات الأعمال." path="/ar/blog/" />
      <PageHero eyebrow="المدونة · KOURA" title="مقالات تفيد قرارك قبل التنفيذ" intro="معلومات عملية تساعدك على فهم نطاق المشروع والخيارات التقنية والتكلفة والاحتياجات اليومية." />
      <section className="py-16 md:py-24">
        <div className="container-koura grid gap-6 md:grid-cols-3">
          {articles.map((article, index) => (
            <Link key={article.to} to={article.to} className="group border border-[#e4e7ec] p-7 transition hover:-translate-y-1 hover:border-koura-orange">
              <span className="text-sm font-bold text-koura-orange">0{index + 1}</span>
              <h2 className="mt-5 text-2xl font-extrabold leading-relaxed">{article.title}</h2>
              <p className="mt-4 leading-8 text-[#5b6472]">{article.summary}</p>
            </Link>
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

export function BlogArticlePage() {
  const location = useLocation()
  const article = articleCopy[location.pathname]
  if (!article) return null
  return (
    <>
      <Seo title={`${article.title} | KOURA`} description={article.sections[0][1]} path={location.pathname} />
      <PageHero eyebrow="مدونة KOURA" title={article.title} intro={article.sections[0][1]} />
      <article className="article-copy py-16">
        <div className="container-koura max-w-[800px]">
          {article.sections.map(([heading, text]) => (
            <section key={heading}>
              <h2>{heading}</h2>
              <p>{text}</p>
            </section>
          ))}
          <Link to="/ar/blog/" className="mt-8 inline-flex h-12 items-center border border-koura-ink px-5 font-bold">العودة للمدونة</Link>
        </div>
      </article>
    </>
  )
}
