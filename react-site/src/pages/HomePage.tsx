import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Code2, Gauge, LayoutPanelTop } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { Seo } from '../components/Seo'

const ThreeLogo = lazy(() => import('../components/ThreeLogo').then((module) => ({ default: module.ThreeLogo })))

const copy = {
  ar: {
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
  { ar: 'تطوير المواقع', en: 'Website Development', outcomeAr: 'مواقع واضحة وسريعة تحوّل الزوار إلى عملاء.', outcomeEn: 'Clear, fast websites that turn visitors into customers.', to: 'web-development' },
  { ar: 'تطبيقات الويب', en: 'Web Applications', outcomeAr: 'واجهات ومنصات مبنية لدعم عمليات العمل المتكررة.', outcomeEn: 'Web platforms built for recurring business workflows.', to: 'mobile-apps' },
  { ar: 'البرمجيات المخصصة', en: 'Custom Software', outcomeAr: 'أنظمة مصممة حول طريقة عمل شركتك الفعلية.', outcomeEn: 'Systems shaped around how your business actually operates.', to: 'custom-software' },
  { ar: 'أنظمة إدارة الأعمال', en: 'Business Systems', outcomeAr: 'تنظيم الحجز والمخزون والاشتراكات والمتابعة.', outcomeEn: 'Structured bookings, inventory, subscriptions and operations.', to: 'gym-management-app' },
  { ar: 'تصميم UI/UX', en: 'UI/UX Design', outcomeAr: 'تجربة مستخدم واضحة تقلل التعقيد وتسرّع الإنجاز.', outcomeEn: 'Clear experiences that reduce complexity and improve completion.', to: 'ui-ux-design' },
  { ar: 'الصيانة والدعم', en: 'Maintenance & Support', outcomeAr: 'استمرار التشغّل والتحديث والإصلاح بعد الإطلاق.', outcomeEn: 'Reliable updates, fixes and improvements after launch.', to: 'maintenance-support' },
]

const projects = [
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

  return (
    <>
      <Seo
        title={isEnglish ? 'KOURA | Software Solutions in Egypt' : 'KOURA | شركة برمجة في مصر'}
        description={t.description}
        path={location.pathname}
      />

      <section className="hero-blueprint" dir={isEnglish ? 'ltr' : 'rtl'}>
        <div className="container-koura relative z-10 grid min-h-[680px] items-center gap-10 py-16 lg:grid-cols-[1.08fr_0.92fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
              <span className="h-px w-10 bg-orange-500" />
              KOURA / Software Solutions
            </p>
            <h1 className="display-font max-w-[800px] text-balance text-[clamp(42px,6.2vw,82px)] font-extrabold leading-[1.03]">
              {t.title}
            </h1>
            <p className="mt-7 max-w-[620px] text-[17px] leading-8 text-slate-300">
              {t.description}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to={`${prefix}/contact/`} className="koura-primary">
                {t.primary}
                {isEnglish ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
              </Link>
              <Link to={`${prefix}/work/`} className="koura-secondary border-white/25 text-white hover:bg-white/10">
                {t.secondary}
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: isEnglish ? 30 : -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.12 }}
            className="hidden lg:block"
          >
            <Suspense fallback={<div className="h-[500px]" aria-hidden="true" />}>
              <ThreeLogo />
            </Suspense>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-8">
        <div className="container-koura grid grid-cols-2 gap-5 md:grid-cols-4">
          {[
            ['01', isEnglish ? 'Business first' : 'فهم احتياج العمل'],
            ['02', isEnglish ? 'Clear process' : 'مسار تنفيذ واضح'],
            ['03', isEnglish ? 'Clean engineering' : 'هندسة برمجية واضحة'],
            ['04', isEnglish ? 'Long-term support' : 'دعم مستمر'],
          ].map(([number, label]) => (
            <div key={number} className="flex items-center gap-3 border-e border-slate-200 px-3">
              <span className="text-xs font-black text-orange-500">{number}</span>
              <span className="text-sm font-bold text-slate-700">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#f8fafc] py-20 md:py-28">
        <div className="container-koura">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-orange-500">01 / {t.services}</p>
              <h2 className="display-font max-w-[760px] text-balance text-4xl font-extrabold leading-[1.12] md:text-6xl">
                {isEnglish ? 'Digital solutions designed around real operations.' : 'حلول رقمية مصممة حول أعمالك الحقيقية.'}
              </h2>
            </div>
            <Link to={`${prefix}/services/`} className="koura-secondary">
              {isEnglish ? 'View all services' : 'كل الخدمات'}
              {isEnglish ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            </Link>
          </div>

          <div className="service-blueprint bg-white">
            {services.map((service, index) => (
              <Link key={service.ar} to={`${prefix}/${service.to}/`} className="service-blueprint__row px-5">
                <span className="text-sm font-black text-orange-500">0{index + 1}</span>
                <h3 className="display-font text-xl font-extrabold">{isEnglish ? service.en : service.ar}</h3>
                <p className="text-[15px] leading-7 text-slate-600">{isEnglish ? service.outcomeEn : service.outcomeAr}</p>
                {isEnglish ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-slash bg-[#111827] py-24 text-white md:py-32" id="work">
        <div className="container-koura">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-orange-400">02 / {t.work}</p>
          <h2 className="display-font max-w-3xl text-balance text-4xl font-extrabold md:text-6xl">
            {isEnglish ? 'Projects built to solve specific workflows.' : 'مشاريع مبنية لحل سير عمل محدد.'}
          </h2>
          <div className="mt-12 grid gap-8">
            {projects.map((project, index) => (
              <motion.article
                key={project.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="project-architecture"
              >
                <div className="project-architecture__preview">
                  <span className="absolute left-6 top-6 text-xs font-black text-orange-400">0{index + 1}</span>
                  <img src={project.image} alt={project.name} />
                </div>
                <div className="project-architecture__meta bg-white text-slate-900">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-500">{isEnglish ? project.categoryEn : project.categoryAr}</p>
                  <h3 className="display-font mt-4 text-3xl font-extrabold">{project.name}</h3>
                  <p className="mt-5 leading-8 text-slate-600">{isEnglish ? project.descriptionEn : project.descriptionAr}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {project.tech.map((item) => (
                      <span key={item} className="border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">{item}</span>
                    ))}
                  </div>
                  <Link to={project.link.startsWith('/') ? (isEnglish ? project.link.replace('/ar/', '/en/') : project.link) : project.link} className="koura-primary mt-8 self-start">
                    {isEnglish ? 'View project' : 'عرض المشروع'}
                    {isEnglish ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28" id="about">
        <div className="container-koura grid gap-12 lg:grid-cols-[0.78fr_1.22fr]">
          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-orange-500">03 / {t.about}</p>
            <h2 className="display-font text-balance text-4xl font-extrabold md:text-6xl">
              {isEnglish ? 'Engineering decisions serve business decisions.' : 'قرارات البرمجة تخدم قرارك التجاري.'}
            </h2>
          </div>
          <div className="grid gap-px bg-slate-200 sm:grid-cols-2">
            {[
              [LayoutPanelTop, isEnglish ? 'Designed around needs' : 'حلول مبنية على احتياجك', isEnglish ? 'We start from the workflow, not a template.' : 'نبدأ بفهم سير العمل، وليس باختيار قالب جاهز.'],
              [Gauge, isEnglish ? 'Thoughtful engineering' : 'هندسة مدروسة', isEnglish ? 'Practical architecture and maintainable code.' : 'بنية واضحة وكود قابل للصيانة والتطوير.'],
              [Code2, isEnglish ? 'Clear communication' : 'تواصل واضح', isEnglish ? 'Scope, timeline and decisions stay visible.' : 'النطاق والمدة والقرار مهمات ظاهرين بوضوح.'],
              [Check, isEnglish ? 'Support beyond launch' : 'دعم بعد الإطلاق', isEnglish ? 'We stay available for updates and improvements.' : 'نواصل الدعم والتحديث والإصلاح بعد التسليم.'],
            ].map(([Icon, title, text]) => (
              <div key={String(title)} className="bg-white p-7">
                <Icon className="text-orange-500" size={22} />
                <h3 className="display-font mt-5 text-xl font-extrabold">{String(title)}</h3>
                <p className="mt-3 leading-7 text-slate-600">{String(text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f8fafc] py-20 md:py-28">
        <div className="container-koura">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-orange-500">04 / {t.process}</p>
          <h2 className="display-font text-balance text-4xl font-extrabold md:text-6xl">
            {isEnglish ? 'A controlled path to delivery.' : 'مسار منضبط حتى الإطلاق.'}
          </h2>
          <div className="mt-12 grid border-y border-slate-200 md:grid-cols-5">
            {(isEnglish
              ? [['01', 'Discover'], ['02', 'Plan'], ['03', 'Design'], ['04', 'Develop'], ['05', 'Launch']]
              : [['01', 'نكتشف'], ['02', 'نخطط'], ['03', 'نصمم'], ['04', 'نطور'], ['05', 'نطلق']]
            ).map(([number, title]) => (
              <div key={number} className="border-e border-slate-200 px-5 py-8">
                <span className="text-xs font-black text-orange-500">{number}</span>
                <h3 className="display-font mt-4 text-xl font-extrabold">{title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#111827] py-20 text-white md:py-24">
        <div className="container-koura grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="mb-4 text-xs font-black uppercase tracking-[0.16em] text-orange-400">{isEnglish ? 'Start a conversation' : 'ابدأ النقاش في مشروعك'}</p>
            <h2 className="display-font max-w-4xl text-balance text-4xl font-extrabold md:text-6xl">
              {isEnglish ? 'Let’s turn the requirement into a reliable system.' : 'حوّل الفكرة إلى نظام برمجي موثوق.'}
            </h2>
          </div>
          <Link to={`${prefix}/contact/`} className="koura-primary min-w-56">
            {t.primary}
            {isEnglish ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
          </Link>
        </div>
      </section>
    </>
  )
}
