import { motion } from 'motion/react'
import { ArrowLeft, Check, Code2, Layers3, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { InquiryForm } from '../features/inquiry/InquiryForm'
import { Seo } from '../components/Seo'

const services = [
  { number: '01', title: 'تصميم وتطوير المواقع', text: 'مواقع شركات ومتاجر إلكترونية واضحة وسريعة للزوار والعملاء.', to: '/ar/web-development/' },
  { number: '02', title: 'تطوير تطبيقات الجوال', text: 'تطبيقات أندرويد وآيفون مبنية لـReact Native من كود واحد.', to: '/ar/mobile-apps/' },
  { number: '03', title: 'أنظمة وبرمجيات مخصصة', text: 'أنظمة مبنية حول طريقة عملك الفعلية بدل الشيتات المتكررة.', to: '/ar/custom-software/' },
  { number: '04', title: 'تصميم الواجهات وتجربة الاستخدام', text: 'شاشات ومسارات ونظام بصري يوضح للعميل ماذا يفعل بعد ذلك.', to: '/ar/ui-ux-design/' },
  { number: '05', title: 'الصيانة والدعم', text: 'تحديثات وإصلاحات وإضافات صغيرة بعد الإطلاق.', to: '/ar/maintenance-support/' },
  { number: '06', title: 'المنصات التعليمية', text: 'فيديوهات وامتحانات وواجبات وتقارير متابعة للطلاب.', to: '/ar/educational-platform/' },
]

const projects = [
  { name: 'سمايل أب', text: 'موقع عيادة أسنان مع حجز أونلاين، مصمم للزائر والمريض.', image: '/assets/img/up-72387215a06e.png', status: 'يعمل الآن', to: 'https://koura-dev.github.io/dent-one-clinic/' },
  { name: 'Qoura', text: 'منتج لإدارة الصالات الرياضية بالأعضاء والاشتراكات والحضور والتقارير.', image: '/assets/img/qoura-logo.webp', status: 'منتج KOURA الرئيسي', to: '/ar/qoura/' },
  { name: 'منصة مستر محمد سامي للكيمياء', text: 'منصة تعليمية للثانوية العامة بالفيديو والامتحانات والواجبات.', image: '/assets/img/chemistry-platform-mobile.png', status: 'تعمل الآن', to: 'https://chemistry-lms-eta.vercel.app/' },
]

export function HomePage() {
  return (
    <>
      <Seo
        title="شركة برمجة في مصر | تصميم مواقع وتطبيقات ومنصات - KOURA"
        description="KOURA شركة برمجة في مصر تطور مواقع الشركات والمتاجر الإلكترونية وتطبيقات الجوال والمنصات والأنظمة المخصصة."
        path="/ar/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'KOURA — قوره للبرمجيات',
          url: 'https://koura.top/',
          areaServed: 'EG',
          inLanguage: 'ar',
        }}
      />
      <section className="relative overflow-hidden bg-koura-ink text-white">
        <div className="absolute inset-y-0 left-0 w-[44%] opacity-20" style={{ backgroundImage: 'radial-gradient(circle at center, #f87115 0, transparent 55%)' }} />
        <div className="container-koura relative grid min-h-[680px] items-center gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
            <p className="mb-6 text-sm font-bold text-koura-orange">KOURA · حلول البرمجيات</p>
            <h1 className="text-balance text-[clamp(3.2rem,8vw,7.5rem)] font-extrabold leading-[1.02]">شركة برمجة في مصر للمواقع والتطبيقات</h1>
            <p className="mt-7 max-w-2xl text-lg leading-9 text-white/68 md:text-xl">نطوّر مواقع الشركات والمتاجر الإلكترونية وتطبيقات الجوال والمنصات التعليمية والأنظمة المخصصة من الفكرة إلى الإطلاق.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="/ar/#contact" className="flex h-12 items-center justify-center gap-3 bg-koura-orange px-6 font-extrabold text-koura-ink">
                ابدأ مشروعك
                <ArrowLeft size={18} />
              </a>
              <a href="/ar/#work" className="flex h-12 items-center justify-center border border-white/30 px-6 font-bold">شاهد أعمالنا</a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70">
              {['كود مخصص 100%', 'واجهة عربية RTL', 'دعم بعد التسليم'].map((item) => (
                <li key={item} className="flex items-center gap-2"><Check size={16} className="text-koura-orange" />{item}</li>
              ))}
            </ul>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className="hidden lg:grid">
            <div className="relative grid aspect-[1.25] place-items-center border border-white/10 bg-white/[0.03]">
              <img src="/assets/img/mark.png" alt="" className="w-[80%]" />
              <div className="absolute inset-5 border border-koura-orange/20" />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-[#e4e7ec] bg-white">
        <div className="container-koura grid divide-y divide-[#e4e7ec] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {['سعر ثابت في عرض مكتوب', 'الكود ملكك', 'دعم بعد التسليم'].map((item) => (
            <div key={item} className="py-7 text-center font-extrabold">{item}</div>
          ))}
        </div>
      </section>

      <section id="about" className="py-16 md:py-24">
        <div className="container-koura grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="text-sm font-bold text-koura-orange">من نحن — KOURA</p>
            <h2 className="mt-5 text-4xl font-extrabold md:text-5xl">شركة برمجيات مصرية.</h2>
          </div>
          <div className="text-lg leading-9 text-[#5b6472]">
            <p>KOURA شركة برمجيات مصرية يقودها محمد قوره، المدير التنفيذي. نبني مواقع وتطبيقات وأنظمة بكود مخصص من الصفر بما يناسب طريقة شغل كل عميل.</p>
            <p className="mt-5"><strong className="text-koura-ink">Qoura</strong> هو نظامنا لإدارة الصالات الرياضية، ونبني أيضًا حلولًا عملاء منها موقع عيادة سمايل أب.</p>
            <Link to="/ar/founder/" className="mt-7 inline-flex h-12 items-center border border-koura-ink px-5 font-bold text-koura-ink">عن المدير التنفيذي</Link>
          </div>
        </div>
      </section>

      <section id="services" className="bg-[#f6f7f9] py-16 md:py-24">
        <div className="container-koura">
          <p className="text-sm font-bold text-koura-orange">02 — الخدمات</p>
          <h2 className="mt-5 max-w-4xl text-balance text-4xl font-extrabold md:text-6xl">مواقع وتطبيقات وأنظمة مخصصة.</h2>
          <div className="mt-10 divide-y divide-[#dfe3e9] border-y border-[#dfe3e9]">
            {services.map((service) => (
              <motion.div key={service.number} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="grid gap-4 py-6 md:grid-cols-[70px_1fr_1.25fr_auto] md:items-center">
                <span className="font-bold text-koura-orange">{service.number}</span>
                <Link to={service.to} className="text-xl font-extrabold hover:text-koura-orange">{service.title}</Link>
                <p className="text-sm leading-7 text-[#5b6472]">{service.text}</p>
                <Link to={service.to} className="flex h-11 items-center gap-2 border border-[#dfe3e9] px-4 text-sm font-bold">التفاصيل <ArrowLeft size={16} /></Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="work" className="bg-koura-ink py-16 text-white md:py-24">
        <div className="container-koura">
          <p className="text-sm font-bold text-koura-orange">03 — أعمال مختارة</p>
          <h2 className="mt-5 text-balance text-4xl font-extrabold md:text-6xl">أعمال حقيقية بتصنيف واضح.</h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {projects.map((project) => (
              <motion.article key={project.name} whileHover={{ y: -6 }} className="border border-white/10 bg-white/[0.03]">
                <div className="grid h-72 place-items-center bg-[#0c1322] p-8">
                  <img src={project.image} alt={project.name} className="max-h-52 w-auto object-contain" />
                </div>
                <div className="p-6">
                  <span className="text-xs font-bold text-koura-orange">{project.status}</span>
                  <h3 className="mt-3 text-2xl font-extrabold">{project.name}</h3>
                  <p className="mt-3 leading-8 text-white/65">{project.text}</p>
                  <a href={project.to} className="mt-6 inline-flex h-11 items-center gap-2 bg-koura-orange px-4 text-sm font-extrabold text-koura-ink">
                    عرض المشروع <ArrowLeft size={16} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-koura grid gap-8 md:grid-cols-3">
          {[{ icon: Code2, title: 'نفهم', text: 'نتعرف على عملك وعملائك وأهدافك.' }, { icon: Layers3, title: 'نصمم', text: 'نرسم التجربة والواجهة قبل البناء.' }, { icon: Smartphone, title: 'نبني ونطلق', text: 'نطور على مراحل ونطلق وندعم المشروع.' }].map((step) => (
            <motion.div key={step.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="border border-[#e4e7ec] p-7">
              <step.icon className="text-koura-orange" />
              <h3 className="mt-5 text-2xl font-extrabold">{step.title}</h3>
              <p className="mt-3 leading-8 text-[#5b6472]">{step.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="faq" className="bg-[#f6f7f9] py-16 md:py-24">
        <div className="container-koura max-w-4xl">
          <p className="text-sm font-bold text-koura-orange">الأسئلة الشائعة</p>
          <h2 className="mt-5 text-4xl font-extrabold md:text-5xl">أسئلة قبل البدء</h2>
          <div className="mt-8 divide-y divide-[#dfe3e9] border-y border-[#dfe3e9]">
            {[
              ['كم تكلفة الموقع أو التطبيق؟', 'تتحدد التكلفة بالنطاق وعدد الصفحات أو الشاشات والتكاملات والمحتوى. نرسل عرضًا مكتوبًا وسعرًا ومدة قبل البدء.'],
              ['لمن يعود الكود؟', 'عند التسليم تحصل على الكود المصدري والاستضافة والنطاق باسمك حسب الاتفاق.'],
              ['كم تستغرق مدة المشروع؟', 'الموقع الصغير يحتاج بضعة أسابيع بعد جاهزية المحتوى، بينما الأنظمة والتطبيقات تحتاج وقتًا أطول حسب النطاق.'],
              ['هل تقدمون دعمًا بعد التسليم؟', 'نعم، تحديثات وإصلاحات وإضافات صغيرة باتفاق شهري أو كعمل منفرد.'],
            ].map(([question, answer]) => (
              <details key={question} className="py-5">
                <summary className="cursor-pointer font-extrabold">{question}</summary>
                <p className="mt-3 leading-8 text-[#5b6472]">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="bg-koura-ink py-16 text-white md:py-24">
        <div className="container-koura grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm font-bold text-koura-orange">ابدأ مشروعك</p>
            <h2 className="mt-5 text-balance text-4xl font-extrabold md:text-6xl">ابعث فكرتك وخد عرض سعر مكتوب.</h2>
            <p className="mt-6 max-w-xl leading-8 text-white/65">أخبرنا بما تريد بناءه، والوظائف المطلوبة، والمدة المتوقعة إن كانت لديك مواعيد محددة.</p>
          </div>
          <InquiryForm />
        </div>
      </section>
    </>
  )
}
