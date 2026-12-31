import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Code2, Gauge, LayoutPanelTop, Layers, Sparkles, Cpu } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Seo } from '../components/Seo'
import { Tilt3DCard } from '../components/Tilt3DCard'

const ThreeLogo = lazy(() => import('../components/ThreeLogo').then((module) => ({ default: module.ThreeLogo })))

const copy = {
  ar: {
    badge: 'حلول برمجية بتجربة ثلاثية الأبعاد',
    title: 'نبني التكنولوجيا حول احتياجات أعمالك',
    description: 'نصمّم ونطوّر مواقع وتطبيقات وأنظمة مخصصة تساعد الشركات على العمل بوضوح وكفاءة وتنمو بثقة.',
    primary: 'ابدأ مشروعك',
    secondary: 'استكشف أعمالنا',
    services: 'الخدمات',
    work: 'أعمال مختارة',
    about: 'من نحن',
    process: 'من الفكرة إلى الإطلاق',
  },
  en: {
    badge: '3D-first Software Engineering',
    title: 'Technology built around your business',
    description: 'We design and develop websites, web applications and custom software that help businesses operate clearly and scale confidently.',
    primary: 'Start a project',
    secondary: 'Explore our work',
    services: 'Services',
    work: 'Selected work',
    about: 'About KOURA',
    process: 'From discovery to launch',
  },
}

const services = [
  { icon: Layers, ar: 'تطوير المواقع', en: 'Website Development', outcomeAr: 'مواقع واضحة وسريعة تحوّل الزوار إلى عملاء.', outcomeEn: 'Clear, fast websites that turn visitors into customers.', to: 'web-development' },
  { icon: Cpu, ar: 'تطبيقات الويب', en: 'Web Applications', outcomeAr: 'واجهات ومنصات مبنية لدعم عمليات العمل المتكررة.', outcomeEn: 'Web platforms built for recurring business workflows.', to: 'mobile-apps' },
  { icon: Code2, ar: 'البرمجيات المخصصة', en: 'Custom Software', outcomeAr: 'أنظمة مصممة حول طريقة عمل شركتك الفعلية.', outcomeEn: 'Systems shaped around how your business actually operates.', to: 'custom-software' },
  { icon: Gauge, ar: 'أنظمة إدارة الأعمال', en: 'Business Systems', outcomeAr: 'تنظيم الحجز والمخزون والاشتراكات والمتابعة.', outcomeEn: 'Structured bookings, inventory, subscriptions and operations.', to: 'gym-management-app' },
  { icon: Sparkles, ar: 'تصميم UI/UX', en: 'UI/UX Design', outcomeAr: 'تجربة مستخدم واضحة تقلل التعقيد وتسرّع الإنجاز.', outcomeEn: 'Clear experiences that reduce complexity and improve completion.', to: 'ui-ux-design' },
  { icon: LayoutPanelTop, ar: 'الصيانة والدعم', en: 'Maintenance & Support', outcomeAr: 'استمرار التشغيل والتحديث والإصلاح بعد الإطلاق.', outcomeEn: 'Reliable updates, fixes and improvements after launch.', to: 'maintenance-support' },
]

const defaultProjects = [
  { name: 'Smile Up', categoryAr: 'موقع عيادة أسنان', categoryEn: 'Dental clinic website', descriptionAr: 'موقع لمراجعة خدمات العيادة وطلب حجز موعد أونلاين.', descriptionEn: 'A clinic website for reviewing services and requesting appointments.', image: '/assets/img/up-72387215a06e.png', tech: ['HTML', 'CSS', 'JavaScript', 'Firebase'], link: 'https://koura-dev.github.io/dent-one-clinic/' },
  { name: 'Qoura', categoryAr: 'نظام إدارة صالات رياضية', categoryEn: 'Gym management system', descriptionAr: 'برنامج لإدارة الأعضاء والاشتراكات والحضور والتقارير.', descriptionEn: 'Software for members, subscriptions, attendance and reports.', image: '/assets/img/qoura-logo.webp', tech: ['React Native', 'Expo', 'TypeScript'], link: '/ar/qoura/' },
  { name: 'منصة الكيمياء', categoryAr: 'منصة تعليمية', categoryEn: 'Education platform', descriptionAr: 'منصة دروس وامتحانات وواجبات للطلاب مع متابعة التقدم.', descriptionEn: 'Lessons, assessments, assignments and student progress tracking.', image: '/assets/img/chemistry-platform-mobile.png', tech: ['Web Platform', 'Arabic RTL'], link: 'https://chemistry-lms-eta.vercel.app/' },
]

export function HomePage() {
  const location = useLocation()
  const isEnglish = location.pathname.startsWith('/en')
  const lang = isEnglish ? 'en' : 'ar'
  const prefix = isEnglish ? '/en' : '/ar'
  const t = copy[lang]
  const [mounted, setMounted] = useState(false)
  const [projects, setProjects] = useState(defaultProjects)

  useEffect(() => {
    setMounted(true)
    fetch('/api/public/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { projects?: Array<Record<string, unknown>> } | null) => {
        if (!data?.projects?.length) return
        setProjects(
          data.projects.map((p) => ({
            name: String(isEnglish ? (p.name_en || p.name || '') : (p.name || '')),
            categoryAr: String(p.category_ar || ''),
            categoryEn: String(p.category_en || p.category_ar || ''),
            descriptionAr: String(p.description_ar || ''),
            descriptionEn: String(p.description_en || p.description_ar || ''),
            image: String(p.image_url || '/assets/img/og.png'),
            tech: String(p.tech || '').split(',').map((s) => s.trim()).filter(Boolean),
            link: String(p.live_url || '/ar/work/'),
          })),
        )
      })
      .catch(() => undefined)
  }, [isEnglish])

  return (
    <>
      <Seo
        title={isEnglish ? 'KOURA | Software Solutions in Egypt' : 'شركة برمجة في مصر | تصميم مواقع وتطبيقات ومنصات - KOURA'}
        description={t.description}
        path={location.pathname}
      />

      {/* ===== Hero Section ===== */}
      <section className="hero-blueprint relative" dir={isEnglish ? 'ltr' : 'rtl'}>
        <div className="container-koura relative z-10 grid min-h-[600px] items-center gap-10 py-14 lg:min-h-[calc(100vh-76px)] lg:grid-cols-[1.06fr_0.94fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20"
          >
            <div className="glass-pill mb-6">
              <span className="glass-pill__dot" />
              <span>{t.badge}</span>
            </div>

            <h1 className="display-font gradient-text max-w-[820px] text-balance text-[clamp(36px,5.4vw,72px)] font-extrabold leading-[1.34]">
              {t.title}
            </h1>

            <p className="mt-7 max-w-[600px] text-[17px] leading-9 text-stone-300">
              {t.description}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to={`${prefix}/contact/`} className="koura-primary">
                {t.primary}
                {isEnglish ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
              </Link>
              <Link to={`${prefix}/work/`} className="koura-secondary">
                {t.secondary}
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              {[
                isEnglish ? 'Custom Architecture' : 'معمارية مخصصة',
                isEnglish ? 'Interactive 3D UX' : 'تجربة ثلاثية الأبعاد',
                isEnglish ? 'SEO Optimized' : 'تهيئة كاملة لمحركات البحث',
              ].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-stone-300 backdrop-blur-md"
                >
                  {chip}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.88, rotateY: isEnglish ? -16 : 16 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 overflow-hidden"
          >
            <div className="pointer-events-none absolute inset-6 z-0 rounded-full bg-gradient-to-tr from-orange-500/25 via-amber-500/18 to-orange-700/15 blur-3xl" aria-hidden="true" />
            <div className="relative z-10">
            {mounted ? (
              <Suspense fallback={<div className="h-[300px] lg:h-[500px]" aria-hidden="true" />}>
                <ThreeLogo />
              </Suspense>
            ) : (
              <div className="h-[300px] lg:h-[500px]" aria-hidden="true" />
            )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== Pillars Strip ===== */}
      <section className="border-y border-white/10 bg-[#120e0b]/60 py-7 backdrop-blur-md">
        <div className="container-koura grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            ['01', isEnglish ? 'Business first' : 'فهم احتياج العمل'],
            ['02', isEnglish ? 'Clear process' : 'مسار تنفيذ واضح'],
            ['03', isEnglish ? 'Clean engineering' : 'هندسة برمجية واضحة'],
            ['04', isEnglish ? 'Long-term support' : 'دعم مستمر'],
          ].map(([number, label], idx) => (
            <motion.div
              key={number}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3"
            >
              <span className="gradient-text-orange text-xs font-black">{number}</span>
              <span className="text-sm font-bold text-stone-200">{label}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== 3D Services Bento Grid ===== */}
      <section className="py-20 md:py-28">
        <div className="container-koura">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-orange-400">
                01 / {t.services}
              </p>
              <h2 className="display-font max-w-[760px] text-balance text-3xl font-extrabold leading-[1.35] text-white md:text-5xl">
                {isEnglish ? 'Digital solutions designed around real operations.' : 'حلول رقمية مصممة حول أعمالك الحقيقية.'}
              </h2>
            </div>
            <Link to={`${prefix}/services/`} className="koura-secondary">
              {isEnglish ? 'View all services' : 'كل الخدمات'}
              {isEnglish ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => {
              const Icon = service.icon
              return (
                <motion.div
                  key={service.ar}
                  initial={{ opacity: 0, y: 24, rotateX: 10 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.06, duration: 0.55 }}
                  style={{ transformPerspective: 1000 }}
                >
                  <Tilt3DCard className="glass-panel h-full rounded-3xl p-7">
                    <Link to={`${prefix}/${service.to}/`} className="tilt-3d-inner flex h-full flex-col">
                      <div className="flex items-center justify-between">
                        <span className="grid size-12 place-items-center rounded-2xl border border-orange-400/35 bg-orange-500/12 text-orange-300 shadow-[0_0_24px_-6px_rgba(255,107,0,0.5)]">
                          <Icon size={22} />
                        </span>
                        <span className="text-xs font-black text-amber-400/90">0{index + 1}</span>
                      </div>
                      <h3 className="display-font mt-6 text-xl font-extrabold text-white">
                        {isEnglish ? service.en : service.ar}
                      </h3>
                      <p className="mt-3 flex-1 text-[15px] leading-8 text-stone-300">
                        {isEnglish ? service.outcomeEn : service.outcomeAr}
                      </p>
                      <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-orange-300">
                        <span>{isEnglish ? 'Explore service' : 'اكتشف الخدمة'}</span>
                        {isEnglish ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
                      </div>
                    </Link>
                  </Tilt3DCard>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== 3D Projects Showcase ===== */}
      <section className="section-slash py-20 md:py-28" id="work">
        <div className="container-koura">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-orange-400">
            02 / {t.work}
          </p>
          <h2 className="display-font max-w-3xl text-balance text-3xl font-extrabold text-white md:text-5xl">
            {isEnglish ? 'Projects built to solve specific workflows.' : 'مشاريع مبنية لحل سير عمل محدد.'}
          </h2>
          <div className="mt-12 grid gap-8">
            {projects.map((project, index) => (
              <motion.div
                key={project.name}
                initial={{ opacity: 0, y: 28, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
              >
                <Tilt3DCard intensity={6} className="project-architecture">
                  <div className="project-architecture__preview">
                    <span className="absolute start-6 top-6 z-10 rounded-full border border-orange-400/35 bg-orange-500/12 px-3 py-1 text-xs font-black text-orange-300 backdrop-blur-md">
                      0{index + 1}
                    </span>
                    <img src={project.image} alt={project.name} loading="lazy" />
                  </div>
                  <div className="project-architecture__meta tilt-3d-inner">
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-400">
                      {isEnglish ? project.categoryEn : project.categoryAr}
                    </p>
                    <h3 className="display-font mt-4 text-3xl font-extrabold text-white">{project.name}</h3>
                    <p className="mt-5 leading-8 text-stone-300">
                      {isEnglish ? project.descriptionEn : project.descriptionAr}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {project.tech.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-bold text-stone-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    {project.link.startsWith('/') ? (
                      <Link to={isEnglish ? project.link.replace('/ar/', '/en/') : project.link} className="koura-primary mt-8 self-start">
                        {isEnglish ? 'View project' : 'عرض المشروع'}
                        {isEnglish ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
                      </Link>
                    ) : (
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="koura-primary mt-8 self-start">
                        {isEnglish ? 'View project' : 'عرض المشروع'}
                        {isEnglish ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
                      </a>
                    )}
                  </div>
                </Tilt3DCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== About Pillars ===== */}
      <section className="py-20 md:py-28" id="about">
        <div className="container-koura grid gap-12 lg:grid-cols-[0.78fr_1.22fr]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-orange-400">
              03 / {t.about}
            </p>
            <h2 className="display-font gradient-text text-balance text-3xl font-extrabold md:text-5xl">
              {isEnglish ? 'Engineering decisions serve business decisions.' : 'قرارات البرمجة تخدم قرارك التجاري.'}
            </h2>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              [LayoutPanelTop, isEnglish ? 'Designed around needs' : 'حلول مبنية على احتياجك', isEnglish ? 'We start from the workflow, not a template.' : 'نبدأ بفهم سير العمل، وليس باختيار قالب جاهز.'],
              [Gauge, isEnglish ? 'Thoughtful engineering' : 'هندسة مدروسة', isEnglish ? 'Practical architecture and maintainable code.' : 'بنية واضحة وكود قابل للصيانة والتطوير.'],
              [Code2, isEnglish ? 'Clear communication' : 'تواصل واضح', isEnglish ? 'Scope, timeline and decisions stay visible.' : 'النطاق والمدة والقرارات واضحة طوال المشروع.'],
              [Check, isEnglish ? 'Support beyond launch' : 'دعم بعد الإطلاق', isEnglish ? 'We stay available for updates and improvements.' : 'نواصل الدعم والتحديث والإصلاح بعد التسليم.'],
            ].map(([Icon, title, text], idx) => (
              <motion.div
                key={String(title)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
              >
                <Tilt3DCard className="glass-panel h-full rounded-3xl p-7">
                  <div className="tilt-3d-inner">
                    <span className="grid size-11 place-items-center rounded-xl border border-orange-400/35 bg-orange-500/15 text-orange-300">
                      <Icon size={20} />
                    </span>
                    <h3 className="display-font mt-5 text-xl font-extrabold text-white">{String(title)}</h3>
                    <p className="mt-3 leading-7 text-stone-300">{String(text)}</p>
                  </div>
                </Tilt3DCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Process Timeline ===== */}
      <section className="py-20 md:py-28">
        <div className="container-koura">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-orange-400">
            04 / {t.process}
          </p>
          <h2 className="display-font text-balance text-3xl font-extrabold text-white md:text-5xl">
            {isEnglish ? 'A controlled path to delivery.' : 'مسار منضبط حتى الإطلاق.'}
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-5">
            {(isEnglish
              ? [['01', 'Discover'], ['02', 'Plan'], ['03', 'Design'], ['04', 'Develop'], ['05', 'Launch']]
              : [['01', 'نكتشف'], ['02', 'نخطط'], ['03', 'نصمم'], ['04', 'نطور'], ['05', 'نطلق']]
            ).map(([number, title], idx) => (
              <motion.div
                key={number}
                initial={{ opacity: 0, y: 18, rotateY: 12 }}
                whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                style={{ transformPerspective: 900 }}
              >
                <Tilt3DCard className="glass-panel rounded-2xl px-5 py-8 text-center">
                  <div className="tilt-3d-inner">
                    <span className="gradient-text-orange text-xs font-black">{number}</span>
                    <h3 className="display-font mt-3 text-xl font-extrabold text-white">{title}</h3>
                  </div>
                </Tilt3DCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA Banner ===== */}
      <section className="py-12 md:py-16">
        <div className="container-koura">
          <Tilt3DCard intensity={5} className="glass-panel overflow-hidden rounded-[1.75rem] p-6 md:p-10">
            <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-orange-500/22 blur-3xl" style={{ position: 'absolute' }} aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-amber-600/22 blur-3xl" style={{ position: 'absolute' }} aria-hidden="true" />
            <div className="tilt-3d-inner relative z-10 grid items-center gap-5 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="mb-2.5 text-[11px] font-black uppercase tracking-[0.18em] text-amber-400">
                  {isEnglish ? 'Start a conversation' : 'ابدأ النقاش في مشروعك'}
                </p>
                <h2 className="display-font gradient-text max-w-2xl text-balance text-2xl font-extrabold leading-snug md:text-4xl">
                  {isEnglish ? 'Let’s turn the requirement into a reliable system.' : 'حوّل الفكرة إلى نظام برمجي موثوق.'}
                </h2>
              </div>
              <Link to={`${prefix}/contact/`} className="koura-primary min-w-56">
                {t.primary}
                {isEnglish ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
              </Link>
            </div>
          </Tilt3DCard>
        </div>
      </section>
    </>
  )
}
