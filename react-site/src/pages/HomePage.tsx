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
      <section
        className="scene scene-3d relative min-h-[720px] bg-koura-ink text-white"
        data-scene="hero"
        onPointerMove={(event) => {
          if (event.pointerType === 'touch') return
          const rect = event.currentTarget.getBoundingClientRect()
          const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
          const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2
          event.currentTarget.style.setProperty('--mx', x.toFixed(3))
          event.currentTarget.style.setProperty('--my', y.toFixed(3))
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty('--mx', '0')
          event.currentTarget.style.setProperty('--my', '0')
        }}
      >
        <div className="scene-layer depth-0 cinematic-grid absolute inset-0" data-depth="0" aria-hidden="true" />
        <div className="scene-layer depth-1 absolute -left-28 top-20" data-depth="1" aria-hidden="true">
          <div className="hero-glow" />
        </div>
        <div className="scene-layer depth-2 absolute right-[5%] top-[18%] hidden lg:block" data-depth="2" aria-hidden="true">
          <div className="orbit-ring" />
        </div>
        <div className="scene-layer depth-5" data-depth="5" aria-hidden="true">
          <i className="particle left-[9%] top-[22%]" />
          <i className="particle left-[22%] top-[68%]" style={{ animationDelay: '-2s' }} />
          <i className="particle right-[10%] top-[34%]" style={{ animationDelay: '-4s' }} />
          <i className="particle right-[28%] top-[76%]" style={{ animationDelay: '-6s' }} />
        </div>
        <div className="container-koura relative z-10 grid min-h-[720px] items-center gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div data-depth="4" className="depth-4" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
            <p className="future-kicker mb-6">نظام برمجي · إصدار 2027</p>
            <h1 className="text-balance text-[clamp(3.2rem,8vw,7.5rem)] font-extrabold leading-[1.02]">
              شركة برمجة في مصر
              <motion.span
                className="mt-2 block text-koura-orange"
                initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
                animate={{ opacity: 1, clipPath: 'inset(0 0 0 0)' }}
                transition={{ delay: 0.45, duration: 0.75, ease: [0.2, 0.7, 0.2, 1] }}
              >
                للمواقع والتطبيقات
              </motion.span>
            </h1>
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
          <motion.div data-depth="3" className="mark-visual scene-layer depth-3 hidden lg:grid" initial={{ opacity: 0, scale: 0.78, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="mark-stage" aria-hidden="true">
              <div className="mark-stage__grid" />
              <div className="mark-stage__orbit mark-stage__orbit--one" />
              <div className="mark-stage__orbit mark-stage__orbit--two" />
              <div className="mark-stage__core">
                <img src="/assets/img/logo-wide-900.png" alt="KOURA — حلول البرمجيات" />
              </div>
              <div className="mark-stage__panel mark-stage__panel--one">01</div>
              <div className="mark-stage__panel mark-stage__panel--two">KOURA</div>
              <div className="mark-stage__shadow" />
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

      <section className="overflow-hidden bg-[#080c16] py-16 text-white md:py-20">
        <div className="container-koura">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="future-kicker">واجهات الجيل القادم</p>
              <h2 className="mt-5 max-w-3xl text-balance text-3xl font-extrabold leading-[1.2] md:text-5xl">نصمّم أنظمة رقمية واضحة، ذكية، وسريعة الاستجابة.</h2>
            </div>
            <span className="glass-chip px-4 py-2 text-xs text-white/60">معيار تجربة 2027</span>
          </div>
          <div className="bento-grid">
            <motion.article
              data-depth="4"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bento-card bento-card--wide p-7"
            >
              <div className="absolute -left-16 -top-20 size-64 rounded-full bg-koura-orange/10 blur-3xl" />
              <p className="text-xs font-bold text-koura-orange">01 / تجربة موحدة</p>
              <h3 className="mt-5 max-w-xl text-3xl font-extrabold leading-tight">واجهة عربية مصممة لكل حجم شاشة.</h3>
              <div className="mt-9 grid grid-cols-3 gap-3">
                {[360, 768, 1920].map((size) => (
                  <div key={size} className="border border-white/10 p-3 text-center">
                    <span className="block text-xl font-black text-koura-orange">{size}</span>
                    <span className="mt-1 block text-[10px] text-white/45">PX</span>
                  </div>
                ))}
              </div>
              <div className="data-line mt-8" />
            </motion.article>
            <motion.article
              data-depth="4"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="bento-card bento-card--narrow p-7"
            >
              <p className="text-xs font-bold text-koura-orange">02 / أداء متحكم</p>
              <h3 className="mt-5 text-2xl font-extrabold">حركة لها معنى، مش مجرد حركة.</h3>
              <div className="mt-8 space-y-3">
                {['إدخال ذكي', 'تعرض بصري واضح', 'Reduced Motion'].map((item, index) => (
                  <div key={item} className="flex items-center justify-between border-b border-white/8 pb-3 text-sm text-white/65">
                    <span>{item}</span>
                    <span className="font-black text-koura-orange">0{index + 1}</span>
                  </div>
                ))}
              </div>
            </motion.article>
          </div>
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
              <motion.div key={service.number} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="service-row grid gap-4 py-6 md:grid-cols-[70px_1fr_1.25fr_auto] md:items-center">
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
              <motion.article key={project.name} whileHover={{ y: -6 }} className="project-card border border-white/10 bg-white/[0.03]">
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
