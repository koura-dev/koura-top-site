import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Phone, Send } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { Seo } from '../components/Seo'

type CorporateKind = 'services' | 'work' | 'about' | 'contact'

const serviceItems = [
  { ar: 'تطوير المواقع', en: 'Website Development', problemAr: 'محتاج موقع يعكس مصداقية الشركة ويسهّل الوصول للخدمة.', problemEn: 'You need a credible website that makes it easy to understand and request your service.', solutionAr: 'موقع سريع ومنظم يتحول بوضوح من التعريف إلى طلب التواصل.', solutionEn: 'A fast, structured site that moves visitors from understanding to inquiry.', tech: ['React', 'TypeScript', 'SEO'] },
  { ar: 'تطبيقات الويب', en: 'Web Applications', problemAr: 'خطوات العمل المتكررة أو إدارة الحسابات أصبحت معقدة.', problemEn: 'Repeated workflows or account operations have become too complex.', solutionAr: 'واجهة عمل مبنية حول المستخدم والبيانات والتصميم الواضح.', solutionEn: 'A workflow-focused interface built around users, data and clarity.', tech: ['React', 'API', 'TypeScript'] },
  { ar: 'البرمجيات المخصصة', en: 'Custom Software', problemAr: 'القالب الجاهز لا يشبه طريقة عمل الفريق أو التشغيل.', problemEn: 'A ready-made tool does not match the team’s operating model.', solutionAr: 'نظام واضح يحل مشكلة محددة ويحافظ على قابلية التوسع.', solutionEn: 'A defined system that solves a specific problem and remains scalable.', tech: ['Database', 'API', 'Cloud'] },
  { ar: 'أنظمة إدارة الأعمال', en: 'Business Management Systems', problemAr: 'الاشتراكات والحجز والمخزون والتقارير موزعة بين ملفات متعددة.', problemEn: 'Bookings, inventory, subscriptions and reports are spread across tools.', solutionAr: 'نظام موحد للعمليات الأساسية ومتابعة الأداء.', solutionEn: 'One operational system for core workflows and performance tracking.', tech: ['React', 'D1', 'Cloudflare'] },
  { ar: 'تصميم UI/UX', en: 'UI/UX Design', problemAr: 'الواجهة غير واضحة والعميل لا يعرف الخطوة التالية.', problemEn: 'The interface is unclear and users cannot identify the next step.', solutionAr: 'مسارات مستخدم وشاشات وتصميم يمكن تطوره بثقة.', solutionEn: 'User flows and screen designs that can move cleanly into development.', tech: ['UX', 'Prototypes', 'Design System'] },
]

export function CorporatePage({ kind }: { kind: CorporateKind }) {
  const location = useLocation()
  const isEnglish = location.pathname.startsWith('/en')
  const prefix = isEnglish ? '/en' : '/ar'

  if (kind === 'services') return <ServicesPage isEnglish={isEnglish} prefix={prefix} />
  if (kind === 'work') return <WorkPage isEnglish={isEnglish} prefix={prefix} />
  if (kind === 'about') return <AboutPage isEnglish={isEnglish} />
  return <ContactPage isEnglish={isEnglish} />
}

function PageHeader({ isEnglish, eyebrow, title, intro }: { isEnglish: boolean; eyebrow: string; title: string; intro: string }) {
  return (
    <section className="hero-blueprint min-h-[480px] py-16" dir={isEnglish ? 'ltr' : 'rtl'}>
      <div className="container-koura relative z-10 flex min-h-[400px] items-center">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
          <p className="mb-5 text-xs font-black uppercase tracking-[0.18em] text-orange-400">{eyebrow}</p>
          <h1 className="display-font text-balance text-[clamp(42px,6vw,72px)] font-extrabold leading-[1.05]">{title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{intro}</p>
        </motion.div>
      </div>
    </section>
  )
}

function ServicesPage({ isEnglish, prefix }: { isEnglish: boolean; prefix: string }) {
  return (
    <>
      <Seo title={isEnglish ? 'Services | KOURA' : 'الخدمات | KOURA'} description={isEnglish ? 'Website, application, custom software and business system services.' : 'خدمات تطوير المواقع والتطبيقات والبرمجيات والأنظمة المخصصة.'} path={`${prefix}/services/`} />
      <PageHeader isEnglish={isEnglish} eyebrow={isEnglish ? 'KOURA / Services' : 'KOURA / الخدمات'} title={isEnglish ? 'Services shaped around business outcomes.' : 'خدمات مصممة حول نتائج الأعمال.'} intro={isEnglish ? 'We define the problem before selecting the technology, then build a clear scope and implementation path.' : 'نبدأ بتحديد المشكلة قبل اختيار التقنية، ثم نبني نطاقًا ومسار تنفيذ واضحين.'} />
      <section className="bg-[#f8fafc] py-20">
        <div className="container-koura grid gap-5">
          {serviceItems.map((service, index) => (
            <motion.article key={service.ar} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="grid border border-slate-200 bg-white md:grid-cols-[64px_0.75fr_1fr_0.55fr]">
              <div className="grid min-h-44 place-items-center border-b border-slate-200 font-black text-orange-500 md:border-b-0 md:border-e">0{index + 1}</div>
              <div className="p-7 md:border-e md:border-slate-200">
                <h2 className="display-font text-2xl font-extrabold">{isEnglish ? service.en : service.ar}</h2>
                <p className="mt-4 text-sm leading-7 text-slate-600">{isEnglish ? service.problemEn : service.problemAr}</p>
              </div>
              <div className="p-7">
                <p className="text-xs font-black uppercase tracking-[0.12em] text-orange-500">{isEnglish ? 'Solution' : 'الحل المقترح'}</p>
                <p className="mt-4 leading-8 text-slate-700">{isEnglish ? service.solutionEn : service.solutionAr}</p>
              </div>
              <div className="flex flex-wrap content-start gap-2 p-7">
                {service.tech.map((item) => <span key={item} className="border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">{item}</span>)}
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </>
  )
}

function WorkPage({ isEnglish, prefix }: { isEnglish: boolean; prefix: string }) {
  const projects = [
    { name: 'Smile Up', category: isEnglish ? 'Clinic website' : 'موقع عيادة أسنان', image: '/assets/img/up-72387215a06e.png', text: isEnglish ? 'Clinic website with an online appointment request flow.' : 'موقع عيادة بمسار واضح لطلب الموعد أونلاين.', tech: 'HTML · CSS · JavaScript · Firebase' },
    { name: 'Qoura', category: isEnglish ? 'Gym management software' : 'نظام إدارة صالات رياضية', image: '/assets/img/qoura-logo.webp', text: isEnglish ? 'Members, subscriptions, attendance and financial tracking.' : 'الأعضاء والاشتراكات والحضور والمتابعة المالية.', tech: 'React Native · Expo · TypeScript' },
    { name: 'Mr. Mohamed Sami Chemistry', category: isEnglish ? 'Learning platform' : 'منصة تعليمية', image: '/assets/img/chemistry-platform-mobile.png', text: isEnglish ? 'A learning platform for courses, exams and student progress.' : 'منصة للكورسات والامتحانات والواجبات ومتابعة التقدم.', tech: 'Web Platform · Arabic RTL' },
  ]
  return (
    <>
      <Seo title={isEnglish ? 'Work | KOURA' : 'الأعمال | KOURA'} description={isEnglish ? 'Selected KOURA projects and digital products.' : 'أعمال ومنتجات KOURA الرقمية المختارة.'} path={`${prefix}/work/`} />
      <PageHeader isEnglish={isEnglish} eyebrow={isEnglish ? 'KOURA / Portfolio' : 'KOURA / الأعمال'} title={isEnglish ? 'Verified work. Clear scope.' : 'أعمال حقيقية ونطاق واضح.'} intro={isEnglish ? 'A curated view of projects we have built and products developed by KOURA.' : 'عرض لأعمال ومنتجات KOURA المبنية، من غير ادعاءات غير مثبتة.'} />
      <section className="bg-[#f8fafc] py-20">
        <div className="container-koura grid gap-10">
          {projects.map((project, index) => (
            <article key={project.name} className="project-architecture">
              <div className="project-architecture__preview">
                <span className="absolute left-6 top-6 text-xs font-black text-orange-400">0{index + 1}</span>
                <img src={project.image} alt={project.name} />
              </div>
              <div className="project-architecture__meta">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-500">{project.category}</p>
                <h2 className="display-font mt-4 text-3xl font-extrabold">{project.name}</h2>
                <p className="mt-5 leading-8 text-slate-600">{project.text}</p>
                <p className="mt-6 border-t border-slate-200 pt-5 text-sm font-bold text-slate-500">{project.tech}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

function AboutPage({ isEnglish }: { isEnglish: boolean }) {
  return (
    <>
      <Seo title={isEnglish ? 'About KOURA' : 'من نحن | KOURA'} description={isEnglish ? 'About KOURA, an Egyptian software development company.' : 'تعرف على KOURA، شركة البرمجيات المصرية.'} path={isEnglish ? '/en/about/' : '/ar/about/'} />
      <PageHeader isEnglish={isEnglish} eyebrow={isEnglish ? 'KOURA / About' : 'KOURA / من نحن'} title={isEnglish ? 'An Egyptian software engineering company.' : 'شركة برمجيات مصرية.'} intro={isEnglish ? 'KOURA builds websites, applications and systems around clear business requirements.' : 'تبني KOURA المواقع والتطبيقات والأنظمة حول متطلبات عمل واضحة ومنفذة بعناية.'} />
      <section className="py-20">
        <div className="container-koura grid gap-12 lg:grid-cols-[0.72fr_1.28fr]">
          <div>
            <img src="/assets/img/founder.webp" alt={isEnglish ? 'Mohammed Koura, CEO and Founder' : 'محمد قوره، المدير التنفيذي والمؤسس'} className="aspect-[4/5] w-full object-cover" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-500">{isEnglish ? 'CEO & Founder' : 'المدير التنفيذي والمؤسس'}</p>
            <h2 className="display-font mt-4 text-4xl font-extrabold">{isEnglish ? 'Mohammed Koura' : 'محمد قوره'}</h2>
            <p className="mt-6 max-w-3xl text-lg leading-9 text-slate-600">{isEnglish ? 'Mohammed leads KOURA’s product thinking, software development and project delivery.' : 'يقود محمد قوره التفكير في المنتجات وتطوير البرمجيات وتسليم المشاريع داخل KOURA.'}</p>
            <div className="mt-10 grid gap-px bg-slate-200 sm:grid-cols-2">
              {[
                [isEnglish ? 'Mission' : 'الرسالة', isEnglish ? 'Turn business requirements into useful, maintainable digital systems.' : 'تحويل متطلبات العمل إلى أنظمة رقمية مفيدة وقابلة للتطوير والصيانة.'],
                [isEnglish ? 'Vision' : 'الرؤية', isEnglish ? 'Build reliable software partnerships from idea to long-term operation.' : 'بناء شراكات برمجية موثوقة من الفكرة إلى التشغيل المستمر.'],
              ].map(([title, text]) => (
                <div key={title} className="bg-[#f8fafc] p-7"><h3 className="display-font text-xl font-extrabold">{title}</h3><p className="mt-4 leading-8 text-slate-600">{text}</p></div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function ContactPage({ isEnglish }: { isEnglish: boolean }) {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (String(form.get('name') || '').trim().length < 2) {
      setError(isEnglish ? 'Please enter your name.' : 'اكتب اسمك من فضلك.')
      return
    }
    setError('')
    setSent(true)
  }
  return (
    <>
      <Seo title={isEnglish ? 'Contact KOURA' : 'تواصل مع KOURA'} description={isEnglish ? 'Discuss a website, application or custom software project.' : 'ناقش مشروع موقع أو تطبيق أو نظام مخصص مع KOURA.'} path={isEnglish ? '/en/contact/' : '/ar/contact/'} />
      <PageHeader isEnglish={isEnglish} eyebrow={isEnglish ? 'KOURA / Contact' : 'KOURA / التواصل'} title={isEnglish ? 'Tell us what you need to build.' : 'احكي لنا إيه اللي محتاج تبنيه.'} intro={isEnglish ? 'Share the business goal and scope. We will help define the next clear step.' : 'شاركنا هدف المشروع ونطاقه، وسنساعدك في تحديد الخطوة التالية بوضوح.'} />
      <section className="py-20">
        <div className="container-koura grid gap-10 lg:grid-cols-[0.65fr_1.35fr]">
          <aside>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-500">{isEnglish ? 'Direct contact' : 'التواصل المباشر'}</p>
            <a href="tel:+201145237482" className="mt-6 flex items-center gap-3 text-2xl font-extrabold"><Phone size={22} />01145237482</a>
            <a href="https://wa.me/201145237482" target="_blank" rel="noopener" className="koura-primary mt-5">
              WhatsApp
              <Send size={16} />
            </a>
          </aside>
          <form onSubmit={submit} className="grid gap-5 border border-slate-200 bg-[#f8fafc] p-6 md:grid-cols-2 md:p-8">
            {[
              ['name', isEnglish ? 'Name' : 'الاسم'],
              ['business', isEnglish ? 'Business name' : 'اسم النشاط'],
              ['email', isEnglish ? 'Email' : 'البريد الإلكتروني'],
              ['phone', isEnglish ? 'Phone' : 'رقم الهاتف'],
            ].map(([name, label]) => (
              <label key={name} className="grid gap-2 text-sm font-bold">{label}<input name={name} type={name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'text'} className="h-12 border border-slate-200 bg-white px-3" /></label>
            ))}
            <label className="grid gap-2 text-sm font-bold md:col-span-2">{isEnglish ? 'Service required' : 'الخدمة المطلوبة'}
              <select name="service" className="h-12 border border-slate-200 bg-white px-3">
                {(isEnglish ? ['Website', 'Web application', 'Custom software', 'Business system', 'UI/UX design'] : ['موقع', 'تطبيق ويب', 'برمجيات مخصصة', 'نظام إدارة أعمال', 'تصميم UI/UX']).map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold md:col-span-2">{isEnglish ? 'Project description' : 'وصف المشروع'}<textarea name="description" rows={5} className="border border-slate-200 bg-white p-3" /></label>
            {error && <p role="alert" className="text-sm font-bold text-red-600 md:col-span-2">{error}</p>}
            {sent && <p role="status" className="text-sm font-bold text-orange-600 md:col-span-2">{isEnglish ? 'Your request is ready to review.' : 'تم تجهيز طلبك للمراجعة.'}</p>}
            <button type="submit" className="koura-primary md:col-span-2">{isEnglish ? 'Send project details' : 'أرسل تفاصيل المشروع'}{isEnglish ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}</button>
          </form>
        </div>
      </section>
    </>
  )
}
