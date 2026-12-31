import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Code2, Cpu, Layers, Phone, Send, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { Tilt3DCard } from '../components/Tilt3DCard'
import { ThreeLogoStage } from '../components/ThreeLogoStage'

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
  if (kind === 'about') return <AboutPage isEnglish={isEnglish} prefix={prefix} />
  return <ContactPage isEnglish={isEnglish} />
}

function PageHeader({ isEnglish, eyebrow, title, intro }: { isEnglish: boolean; eyebrow: string; title: string; intro: string }) {
  return (
    <section className="scene border-b border-white/10 py-14 md:py-20" dir={isEnglish ? 'ltr' : 'rtl'}>
      <div className="scene-layer depth-0 cinematic-grid absolute inset-0" aria-hidden="true" />
      <div className="container-koura relative z-10 grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-20 max-w-3xl"
        >
          <div className="glass-pill mb-6">
            <span className="glass-pill__dot" />
            <span>{eyebrow}</span>
          </div>
          <h1 className="display-font gradient-text text-balance text-[clamp(32px,5vw,62px)] font-extrabold leading-[1.36]">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-9 text-stone-300">{intro}</p>
        </motion.div>
        <ThreeLogoStage isEnglish={isEnglish} compact />
      </div>
    </section>
  )
}

function ServicesPage({ isEnglish, prefix }: { isEnglish: boolean; prefix: string }) {
  return (
    <>
      <Seo
        title={isEnglish ? 'Services | KOURA' : 'الخدمات | KOURA'}
        description={isEnglish ? 'Website, application, custom software and business system services.' : 'خدمات تطوير المواقع والتطبيقات والبرمجيات والأنظمة المخصصة.'}
        path={`${prefix}/services/`}
      />
      <PageHeader
        isEnglish={isEnglish}
        eyebrow={isEnglish ? 'KOURA / Services' : 'KOURA / الخدمات'}
        title={isEnglish ? 'Services shaped around business outcomes.' : 'خدمات مصممة حول نتائج الأعمال.'}
        intro={isEnglish ? 'We define the problem before selecting the technology, then build a clear scope and implementation path.' : 'نبدأ بتحديد المشكلة قبل اختيار التقنية، ثم نبني نطاقًا ومسار تنفيذ واضحين.'}
      />
      <section className="py-20">
        <div className="container-koura grid gap-6">
          {serviceItems.map((service, index) => (
            <motion.div
              key={service.ar}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
            >
              <Tilt3DCard intensity={4} className="glass-panel rounded-3xl">
                <article className="relative z-10 grid md:grid-cols-[72px_0.8fr_1fr_0.55fr]">
                  <div className="grid min-h-20 place-items-center border-b border-white/10 font-black text-orange-400 md:border-b-0 md:border-e">
                    0{index + 1}
                  </div>
                  <div className="p-7 md:border-e md:border-white/10">
                    <h2 className="display-font text-2xl font-extrabold text-white">
                      {isEnglish ? service.en : service.ar}
                    </h2>
                    <p className="mt-4 text-sm leading-8 text-stone-300">
                      {isEnglish ? service.problemEn : service.problemAr}
                    </p>
                  </div>
                  <div className="p-7">
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-400">
                      {isEnglish ? 'Solution' : 'الحل المقترح'}
                    </p>
                    <p className="mt-4 leading-8 text-stone-200">
                      {isEnglish ? service.solutionEn : service.solutionAr}
                    </p>
                  </div>
                  <div className="flex flex-wrap content-start gap-2 p-7">
                    {service.tech.map((item) => (
                      <span
                        key={item}
                        className="rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-bold text-orange-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  )
}

function WorkPage({ isEnglish, prefix }: { isEnglish: boolean; prefix: string }) {
  const fallbackProjects = [
    { name: 'Smile Up', category: isEnglish ? 'Clinic website' : 'موقع عيادة أسنان', image: '/assets/img/up-72387215a06e.png', text: isEnglish ? 'Clinic website with an online appointment request flow.' : 'موقع عيادة بمسار واضح لطلب الموعد أونلاين.', tech: 'HTML · CSS · JavaScript · Firebase', link: 'https://koura-dev.github.io/dent-one-clinic/' },
    { name: 'Qoura', category: isEnglish ? 'Gym management software' : 'نظام إدارة صالات رياضية', image: '/assets/img/qoura-logo.webp', text: isEnglish ? 'Members, subscriptions, attendance and financial tracking.' : 'الأعضاء والاشتراكات والحضور والمتابعة المالية.', tech: 'React Native · Expo · TypeScript', link: '/ar/qoura/' },
    { name: 'Mr. Mohamed Sami Chemistry', category: isEnglish ? 'Learning platform' : 'منصة تعليمية', image: '/assets/img/chemistry-platform-mobile.png', text: isEnglish ? 'A learning platform for courses, exams and student progress.' : 'منصة للكورسات والامتحانات والواجبات ومتابعة التقدم.', tech: 'Web Platform · Arabic RTL', link: 'https://chemistry-lms-eta.vercel.app/' },
  ]
  const [projects, setProjects] = useState(fallbackProjects)

  useEffect(() => {
    fetch('/api/public/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { projects?: Array<Record<string, unknown>> } | null) => {
        if (!data?.projects?.length) return
        setProjects(
          data.projects.map((p) => ({
            name: String(isEnglish ? (p.name_en || p.name || '') : (p.name || '')),
            category: String(isEnglish ? (p.category_en || p.category_ar || '') : (p.category_ar || '')),
            image: String(p.image_url || '/assets/img/og.png'),
            text: String(isEnglish ? (p.description_en || p.description_ar || '') : (p.description_ar || '')),
            tech: String(p.tech || '').split(',').map((s) => s.trim()).filter(Boolean).join(' · '),
            link: String(p.live_url || ''),
          })),
        )
      })
      .catch(() => undefined)
  }, [isEnglish])
  return (
    <>
      <Seo
        title={isEnglish ? 'Work | KOURA' : 'الأعمال | KOURA'}
        description={isEnglish ? 'Selected KOURA projects and digital products.' : 'أعمال ومنتجات KOURA الرقمية المختارة.'}
        path={`${prefix}/work/`}
      />
      <PageHeader
        isEnglish={isEnglish}
        eyebrow={isEnglish ? 'KOURA / Portfolio' : 'KOURA / الأعمال'}
        title={isEnglish ? 'Verified work. Clear scope.' : 'أعمال حقيقية ونطاق واضح.'}
        intro={isEnglish ? 'A curated view of projects we have built and products developed by KOURA.' : 'عرض لأعمال ومنتجات KOURA المبنية، من غير ادعاءات غير مثبتة.'}
      />
      <section className="py-20">
        <div className="container-koura grid gap-10">
          {projects.map((project, index) => (
            <Tilt3DCard key={project.name} intensity={5} className="project-architecture">
              <div className="project-architecture__preview">
                <span className="absolute start-6 top-6 z-10 rounded-full border border-orange-400/35 bg-orange-500/12 px-3 py-1 text-xs font-black text-orange-300 backdrop-blur-md">
                  0{index + 1}
                </span>
                <img src={project.image} alt={project.name} loading="lazy" />
              </div>
              <div className="project-architecture__meta tilt-3d-inner">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-400">{project.category}</p>
                <h2 className="display-font mt-4 text-3xl font-extrabold text-white">{project.name}</h2>
                <p className="mt-5 leading-8 text-stone-300">{project.text}</p>
                <p className="mt-6 border-t border-white/10 pt-5 text-sm font-bold text-stone-400">{project.tech}</p>
                {project.link && (
                  project.link.startsWith('/') ? (
                    <Link to={isEnglish ? project.link.replace('/ar/', '/en/') : project.link} className="koura-primary mt-6 self-start">
                      {isEnglish ? 'View project' : 'عرض المشروع'}
                      {isEnglish ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
                    </Link>
                  ) : (
                    <a href={project.link} target="_blank" rel="noopener noreferrer" className="koura-primary mt-6 self-start">
                      {isEnglish ? 'View project' : 'عرض المشروع'}
                      {isEnglish ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
                    </a>
                  )
                )}
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>
    </>
  )
}

function AboutPage({ isEnglish, prefix }: { isEnglish: boolean; prefix: string }) {
  const pillars = [
    {
      icon: Zap,
      title: isEnglish ? 'Performance & Clarity' : 'سرعة ووضوح',
      text: isEnglish
        ? 'Fast, responsive interfaces built to feel effortless on mobile and desktop.'
        : 'واجهات سريعة ومرتبة تشتغل بسلاسة على الموبايل والكمبيوتر بدون تعقيد.',
    },
    {
      icon: Layers,
      title: isEnglish ? 'Scalable Architecture' : 'بنية قابلة للتوسع',
      text: isEnglish
        ? 'Clean codebases and modular systems ready to grow with your business.'
        : 'كود نظيف ومعمارية مرنة تتحمل نمو شغلك وإضافة مميزات جديدة مستقبلاً.',
    },
    {
      icon: ShieldCheck,
      title: isEnglish ? 'Ownership & Transparency' : 'شفافية وملكية كاملة',
      text: isEnglish
        ? 'Clear written scope, milestone delivery, and full source-code ownership.'
        : 'نطاق عمل مكتوب، تسليم على مراحل واضحة، وملكية كاملة للكود والدومين والاستضافة.',
    },
    {
      icon: Sparkles,
      title: isEnglish ? 'Modern 3D Experience' : 'تجربة بصرية حديثة',
      text: isEnglish
        ? 'Interactive motion and depth that elevate brand credibility and engagement.'
        : 'حركات تفاعلية وتجربة ثلاثية الأبعاد ترفع قيمة البراند وتجذب العميل من أول لحظة.',
    },
  ]

  const capabilities = isEnglish
    ? ['Corporate Websites', 'E-commerce', 'Web Platforms', 'Mobile Apps', 'Custom Systems', 'UI/UX Design', '3D Web Experiences', 'SEO & Performance']
    : ['مواقع الشركات', 'متاجر إلكترونية', 'منصات ويب', 'تطبيقات موبايل', 'أنظمة إدارة مخصصة', 'تصميم UI/UX', 'تجارب ويب ثلاثية الأبعاد', 'تهيئة SEO وسرعة']

  return (
    <>
      <Seo
        title={isEnglish ? 'About KOURA' : 'من نحن | KOURA'}
        description={
          isEnglish
            ? 'About KOURA, an Egyptian software engineering studio building modern websites, applications and custom business systems.'
            : 'تعرف على KOURA، شركة برمجيات مصرية متخصصة في تطوير المواقع والتطبيقات والأنظمة المخصصة.'
        }
        path={`${prefix}/about/`}
      />
      <PageHeader
        isEnglish={isEnglish}
        eyebrow={isEnglish ? 'KOURA / About' : 'KOURA / من نحن'}
        title={isEnglish ? 'Engineering digital products built to last.' : 'نصمم ونبني منتجات رقمية تعيش وتنمو.'}
        intro={
          isEnglish
            ? 'KOURA is an Egyptian software solutions studio focused on turning real business workflows into fast, reliable websites, apps and custom systems.'
            : 'KOURA شركة حلول برمجية مصرية تركز على تحويل احتياجات الأعمال الحقيقية إلى مواقع وتطبيقات وأنظمة مخصصة سريعة وموثوقة.'
        }
      />

      {/* Mission & Vision */}
      <section className="py-16 md:py-24">
        <div className="container-koura grid gap-6 md:grid-cols-2">
          {[
            {
              tag: isEnglish ? '01 / Mission' : '01 / الرسالة',
              title: isEnglish ? 'Simplify work through smart software.' : 'تبسيط العمل بحلول برمجية ذكية.',
              text: isEnglish
                ? 'We turn scattered operations into clear, reliable digital systems tailored around how teams actually work.'
                : 'نحوّل العمليات المبعثرة والخطوات اليدوية إلى أنظمة رقمية واضحة ومصممة حول طريقة عمل فريقك الفعلية.',
              icon: Code2,
            },
            {
              tag: isEnglish ? '02 / Vision' : '02 / الرؤية',
              title: isEnglish ? 'Long-term engineering partnerships.' : 'شراكات برمجية طويلة المدى.',
              text: isEnglish
                ? 'Building trusted digital products from initial concept and launch all the way through ongoing growth and support.'
                : 'بناء منتجات رقمية يعتمد عليها العميل من أول فكرة وإطلاق، مروراً بالتطوير والدعم والتوسع المستمر.',
              icon: Cpu,
            },
          ].map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.tag}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
              >
                <Tilt3DCard className="glass-panel h-full rounded-3xl p-8 md:p-10">
                  <div className="tilt-3d-inner">
                    <div className="flex items-center justify-between gap-4">
                      <span className="gradient-text-orange text-xs font-black tracking-[0.14em]">{item.tag}</span>
                      <span className="grid size-11 place-items-center rounded-2xl border border-orange-400/35 bg-orange-500/12 text-orange-300">
                        <Icon size={20} />
                      </span>
                    </div>
                    <h2 className="display-font mt-6 text-2xl font-extrabold text-white md:text-3xl">{item.title}</h2>
                    <p className="mt-4 leading-8 text-stone-300">{item.text}</p>
                  </div>
                </Tilt3DCard>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Core Values / Engineering Pillars */}
      <section className="py-12 md:py-20">
        <div className="container-koura">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-orange-400">
            {isEnglish ? '03 / Principles' : '03 / مبادئنا في العمل'}
          </p>
          <h2 className="display-font gradient-text max-w-3xl text-balance text-3xl font-extrabold md:text-5xl">
            {isEnglish ? 'How we approach every project.' : 'إزاي بنتعامل مع كل مشروع.'}
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <Tilt3DCard className="glass-panel h-full rounded-3xl p-7">
                    <div className="tilt-3d-inner">
                      <span className="grid size-11 place-items-center rounded-xl border border-orange-400/35 bg-orange-500/12 text-orange-300">
                        <Icon size={20} />
                      </span>
                      <h3 className="display-font mt-5 text-lg font-extrabold text-white">{pillar.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-stone-300">{pillar.text}</p>
                    </div>
                  </Tilt3DCard>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Capabilities + CTA */}
      <section className="py-16 md:py-24">
        <div className="container-koura">
          <Tilt3DCard intensity={4} className="glass-panel rounded-[2rem] p-8 md:p-12">
            <div className="tilt-3d-inner grid items-center gap-8 lg:grid-cols-[1.2fr_auto]">
              <div>
                <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-orange-400">
                  {isEnglish ? 'What we build' : 'إيه اللي بنبنيه'}
                </p>
                <h2 className="display-font text-3xl font-extrabold text-white md:text-4xl">
                  {isEnglish ? 'Built for clarity, speed and growth.' : 'مبني للوضوح والسرعة والنمو.'}
                </h2>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="rounded-full border border-orange-400/25 bg-orange-500/10 px-4 py-1.5 text-xs font-bold text-orange-200"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
              <Link to={`${prefix}/contact/`} className="koura-primary min-w-52 justify-self-start lg:justify-self-end">
                {isEnglish ? 'Start a project' : 'ابدأ مشروعك'}
                {isEnglish ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
              </Link>
            </div>
          </Tilt3DCard>
        </div>
      </section>
    </>
  )
}

function ContactPage({ isEnglish }: { isEnglish: boolean }) {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') || '').trim()
    if (name.length < 2) {
      setError(isEnglish ? 'Please enter your name.' : 'اكتب اسمك من فضلك.')
      return
    }
    setError('')
    setSending(true)
    // The request has to be stored before we tell the visitor it was sent.
    const details = [
      form.get('business') ? `${isEnglish ? 'Business' : 'النشاط'}: ${form.get('business')}` : '',
      form.get('email') ? `${isEnglish ? 'Email' : 'البريد'}: ${form.get('email')}` : '',
      String(form.get('description') || ''),
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 2000)
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          whatsapp: String(form.get('phone') || ''),
          project_type: String(form.get('service') || ''),
          project_size: '',
          languages: '',
          details,
          locale: isEnglish ? 'en' : 'ar',
          page_url: window.location.pathname,
          website: '',
        }),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      setSent(true)
    } catch {
      setError(
        isEnglish
          ? 'We could not save your request. Please send it on WhatsApp so it is not lost.'
          : 'لم نتمكن من حفظ طلبك. ابعته على واتساب من فضلك عشان ما يضيعش.'
      )
    } finally {
      setSending(false)
    }
  }
  return (
    <>
      <Seo
        title={isEnglish ? 'Contact KOURA' : 'تواصل مع KOURA'}
        description={isEnglish ? 'Discuss a website, application or custom software project.' : 'ناقش مشروع موقع أو تطبيق أو نظام مخصص مع KOURA.'}
        path={isEnglish ? '/en/contact/' : '/ar/contact/'}
      />
      <PageHeader
        isEnglish={isEnglish}
        eyebrow={isEnglish ? 'KOURA / Contact' : 'KOURA / التواصل'}
        title={isEnglish ? 'Tell us what you need to build.' : 'احكي لنا إيه اللي محتاج تبنيه.'}
        intro={isEnglish ? 'Share the business goal and scope. We will help define the next clear step.' : 'شاركنا هدف المشروع ونطاقه، وسنساعدك في تحديد الخطوة التالية بوضوح.'}
      />
      <section className="py-20">
        <div className="container-koura grid gap-10 lg:grid-cols-[0.65fr_1.35fr]">
          <Tilt3DCard className="glass-panel self-start rounded-3xl p-8">
            <div className="tilt-3d-inner">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-400">
                {isEnglish ? 'Direct contact' : 'التواصل المباشر'}
              </p>
              <a href="tel:+201145237482" className="mt-6 flex items-center gap-3 text-2xl font-extrabold text-white transition hover:text-orange-300">
                <Phone size={22} className="text-orange-400" />
                01145237482
              </a>
              <a href="https://wa.me/201145237482" target="_blank" rel="noopener noreferrer" className="koura-primary mt-6 w-full">
                WhatsApp
                <Send size={16} />
              </a>
            </div>
          </Tilt3DCard>

          <form onSubmit={submit} className="glass-panel relative z-10 grid gap-5 rounded-3xl p-6 md:grid-cols-2 md:p-8">
            {[
              ['name', isEnglish ? 'Name' : 'الاسم'],
              ['business', isEnglish ? 'Business name' : 'اسم النشاط'],
              ['email', isEnglish ? 'Email' : 'البريد الإلكتروني'],
              ['phone', isEnglish ? 'Phone' : 'رقم الهاتف'],
            ].map(([name, label]) => (
              <label key={name} className="grid gap-2 text-sm font-bold text-stone-200">
                {label}
                <input
                  name={name}
                  type={name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'text'}
                  className="h-12 rounded-xl border border-white/15 bg-[#100c0a]/80 px-4 text-white outline-none transition focus:border-orange-400"
                />
              </label>
            ))}
            <label className="grid gap-2 text-sm font-bold text-stone-200 md:col-span-2">
              {isEnglish ? 'Service required' : 'الخدمة المطلوبة'}
              <select
                name="service"
                className="h-12 rounded-xl border border-white/15 bg-[#100c0a]/80 px-4 text-white outline-none transition focus:border-orange-400"
              >
                {(isEnglish
                  ? ['Website', 'Web application', 'Custom software', 'Business system', 'UI/UX design']
                  : ['موقع', 'تطبيق ويب', 'برمجيات مخصصة', 'نظام إدارة أعمال', 'تصميم UI/UX']
                ).map((item) => (
                  <option key={item} className="bg-[#17110e]">{item}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-stone-200 md:col-span-2">
              {isEnglish ? 'Project description' : 'وصف المشروع'}
              <textarea
                name="description"
                rows={5}
                className="rounded-xl border border-white/15 bg-[#100c0a]/80 p-4 text-white outline-none transition focus:border-orange-400"
              />
            </label>
            {error && <p role="alert" className="text-sm font-bold text-rose-400 md:col-span-2">{error}</p>}
            {sent && <p role="status" className="text-sm font-bold text-orange-300 md:col-span-2">{isEnglish ? 'Your request is ready to review.' : 'تم تجهيز طلبك للمراجعة.'}</p>}
            <button type="submit" disabled={sending} className="koura-primary md:col-span-2 disabled:opacity-60">
              {sending
                ? (isEnglish ? 'Sending…' : 'بيتبعت…')
                : (isEnglish ? 'Send project details' : 'أرسل تفاصيل المشروع')}
              {isEnglish ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
            </button>
          </form>
        </div>
      </section>
    </>
  )
}
