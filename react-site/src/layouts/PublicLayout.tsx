import { Link, Outlet, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Menu, Send, X } from 'lucide-react'
import { ScrollProgress } from '../components/ScrollProgress'

const ThreeBackdrop = lazy(() =>
  import('../components/ThreeBackdrop').then((module) => ({ default: module.ThreeBackdrop })),
)

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const location = useLocation()
  const isEnglish = location.pathname === '/en' || location.pathname.startsWith('/en/')
  const prefix = isEnglish ? '/en' : '/ar'
  const navItems = isEnglish
    ? [
        { label: 'Home', to: `${prefix}/` },
        { label: 'Services', to: `${prefix}/services/` },
        { label: 'Work', to: `${prefix}/work/` },
        { label: 'About', to: `${prefix}/about/` },
        { label: 'Insights', to: `${prefix}/blog/` },
        { label: 'Contact', to: `${prefix}/contact/` },
      ]
    : [
        { label: 'الرئيسية', to: `${prefix}/` },
        { label: 'الخدمات', to: `${prefix}/services/` },
        { label: 'الأعمال', to: `${prefix}/work/` },
        { label: 'من نحن', to: `${prefix}/about/` },
        { label: 'المقالات', to: `${prefix}/blog/` },
        { label: 'تواصل', to: `${prefix}/contact/` },
      ]

  // Pages he marks "show in the menu" in the admin join the main navigation.
  const [navPages, setNavPages] = useState<Array<{ slug: string; title_ar: string }>>([])

  useEffect(() => {
    if (isEnglish) {
      setNavPages([])
      return
    }
    fetch('/api/public/pages')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { pages?: Array<{ slug: string; title_ar: string; show_in_nav: number }> } | null) => {
        if (!data?.pages) return
        setNavPages(
          data.pages
            .filter((page) => page.show_in_nav)
            .slice(0, 3)
            .map((page) => ({ slug: page.slug, title_ar: page.title_ar })),
        )
      })
      .catch(() => undefined)
  }, [isEnglish])

  const navLinks = navPages.length
    ? [...navItems, ...navPages.map((page) => ({ label: page.title_ar, to: `${prefix}/${page.slug}/` }))]
    : navItems

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  useEffect(() => {
    document.documentElement.lang = isEnglish ? 'en' : 'ar'
    document.documentElement.dir = isEnglish ? 'ltr' : 'rtl'
  }, [isEnglish])

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="relative min-h-screen bg-[#09090d] text-slate-50">
      <ScrollProgress />

      {/* Full-site ambient aurora + interactive Three.js 3D space canvas */}
      {mounted ? (
        <Suspense fallback={<div className="aurora-bg" aria-hidden="true" />}>
          <ThreeBackdrop />
        </Suspense>
      ) : (
        <div className="aurora-bg" aria-hidden="true" />
      )}

      <header className={`koura-header fixed inset-x-0 top-0 z-50 ${scrolled ? 'koura-header--scrolled' : ''}`}>
        <div className="container-koura flex h-[76px] items-center gap-3">
          <Link
            to={`${prefix}/`}
            className="koura-logo group"
            aria-label={isEnglish ? 'KOURA — Home' : 'KOURA — الرئيسية'}
            dir="ltr"
          >
            <svg
              width="46"
              height="26"
              viewBox="0 0 648 370"
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:scale-110"
            >
              <defs>
                <linearGradient id="kouraLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF6B00" />
                  <stop offset="60%" stopColor="#FF9E2C" />
                  <stop offset="100%" stopColor="#FFD27D" />
                </linearGradient>
              </defs>
              <path
                fill="url(#kouraLogoGrad)"
                d="M184 276L284 363H445L271 203ZM479 51L417 103L521 192L417 281L477 333L640 192ZM454 7H304L130 162L129 8H7V362H129L130 280Z"
              />
            </svg>
            <span className="gradient-text-orange text-lg tracking-[0.14em]">KOURA</span>
          </Link>

          <nav
            className="koura-nav ms-auto hidden items-center gap-7 lg:flex"
            aria-label={isEnglish ? 'Main navigation' : 'القائمة الرئيسية'}
          >
            {navLinks.map((item) => {
              const isActive = item.to === `${prefix}/`
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:ms-0">
            <a
              href="https://wa.me/201145237482"
              target="_blank"
              rel="noopener"
              className="koura-primary hidden sm:inline-flex"
            >
              {isEnglish ? 'Start a project' : 'ابدأ مشروعك'}
              <Send size={16} />
            </a>
            <Link
              to={isEnglish ? '/ar/' : '/en/'}
              className="koura-icon-btn px-3 text-xs font-extrabold"
              lang={isEnglish ? 'ar' : 'en'}
            >
              {isEnglish ? 'AR' : 'EN'}
            </Link>
            <button
              type="button"
              className="koura-icon-btn lg:hidden"
              aria-label={open ? (isEnglish ? 'Close menu' : 'إغلاق القائمة') : (isEnglish ? 'Open menu' : 'فتح القائمة')}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-x-0 bottom-0 top-[76px] z-40 flex flex-col gap-1 bg-[#09090d]/95 px-5 py-6 text-slate-50 backdrop-blur-2xl lg:hidden"
          >
            {navLinks.map((item, idx) => (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: isEnglish ? -14 : 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
              >
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="block border-b border-white/10 py-4 text-xl font-bold transition hover:text-orange-300"
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}
            <a
              href="https://wa.me/201145237482"
              target="_blank"
              rel="noopener"
              className="koura-primary mt-6 w-full"
            >
              {isEnglish ? 'Start a project' : 'ابدأ مشروعك'}
              <Send size={16} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 pt-[76px]">
        <Outlet />
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#09090d]/85 py-16 text-white backdrop-blur-xl">
        <div className="container-koura grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link to={`${prefix}/`} className="inline-flex items-center gap-3">
              <img src="/assets/img/badge-64.png" alt="KOURA" width="44" height="44" className="rounded-xl" />
              <b className="gradient-text-orange text-xl tracking-[0.12em]">KOURA</b>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-8 text-stone-400">
              {isEnglish
                ? 'We turn business requirements into reliable websites, applications and custom systems.'
                : 'نحوّل احتياجات الأعمال إلى مواقع وتطبيقات وأنظمة برمجية موثوقة.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                className="group grid size-11 place-items-center rounded-2xl border border-orange-400/20 bg-white/[0.04] text-stone-300 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] backdrop-blur-md transition duration-200 hover:-translate-y-1.5 hover:scale-105 hover:border-orange-400/70 hover:bg-orange-500/15 hover:text-orange-400 hover:shadow-[0_12px_28px_-8px_rgba(255,107,0,0.55)]"
                href="https://www.facebook.com/share/1Dnbn1jvce/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="فيسبوك"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 22v-8.5h2.8l.45-3.4H13.5V7.9c0-.98.27-1.65 1.68-1.65h1.8V3.2c-.31-.04-1.38-.14-2.62-.14-2.6 0-4.36 1.58-4.36 4.49v2.55H7.1v3.4H10V22h3.5Z" />
                </svg>
              </a>
              <a
                className="group grid size-11 place-items-center rounded-2xl border border-orange-400/20 bg-white/[0.04] text-stone-300 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] backdrop-blur-md transition duration-200 hover:-translate-y-1.5 hover:scale-105 hover:border-orange-400/70 hover:bg-orange-500/15 hover:text-orange-400 hover:shadow-[0_12px_28px_-8px_rgba(255,107,0,0.55)]"
                href="https://www.linkedin.com/in/mohmed-koura-56662b423"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="لينكدإن"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94ZM20.44 13.02c0-3.04-1.62-4.72-4.18-4.72-1.92 0-2.79 1.06-3.27 1.8V8.5H9.62c.04.98 0 11 0 11h3.37v-6.14c0-.33.03-.66.12-.9.26-.65.86-1.33 1.87-1.33 1.32 0 1.85 1 1.85 2.48v5.89h3.38v-6.48h.23Z" />
                </svg>
              </a>
              <a
                className="group grid size-11 place-items-center rounded-2xl border border-orange-400/20 bg-white/[0.04] text-stone-300 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] backdrop-blur-md transition duration-200 hover:-translate-y-1.5 hover:scale-105 hover:border-orange-400/70 hover:bg-orange-500/15 hover:text-orange-400 hover:shadow-[0_12px_28px_-8px_rgba(255,107,0,0.55)]"
                href="https://www.instagram.com/kourasoftware"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="إنستجرام"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                className="group grid size-11 place-items-center rounded-2xl border border-orange-400/20 bg-white/[0.04] text-stone-300 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] backdrop-blur-md transition duration-200 hover:-translate-y-1.5 hover:scale-105 hover:border-orange-400/70 hover:bg-orange-500/15 hover:text-orange-400 hover:shadow-[0_12px_28px_-8px_rgba(255,107,0,0.55)]"
                href="https://wa.me/201145237482"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2a9.92 9.92 0 0 0-8.52 15.02L2 22l5.15-1.35A9.93 9.93 0 1 0 12.04 2Zm5.78 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.15-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.3-.13.6.17.29.76 1.26 1.64 2.04 1.13 1 2.08 1.31 2.37 1.46.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.48.22.55.34.08.12.08.7-.16 1.38Z" />
                </svg>
              </a>
            </div>
          </div>
          <nav aria-label={isEnglish ? 'Services' : 'الخدمات'}>
            <h2 className="mb-4 text-sm font-extrabold uppercase tracking-[0.1em] text-orange-300">
              {isEnglish ? 'Services' : 'الخدمات'}
            </h2>
            <ul className="space-y-3 text-sm text-stone-400">
              <li><Link className="transition hover:text-white" to={`${prefix}/web-development/`}>{isEnglish ? 'Website development' : 'تطوير المواقع'}</Link></li>
              <li><Link className="transition hover:text-white" to={`${prefix}/mobile-apps/`}>{isEnglish ? 'Mobile applications' : 'تطبيقات الموبايل'}</Link></li>
              <li><Link className="transition hover:text-white" to={`${prefix}/custom-software/`}>{isEnglish ? 'Custom software' : 'أنظمة مخصصة'}</Link></li>
              <li><Link className="transition hover:text-white" to={`${prefix}/ui-ux-design/`}>{isEnglish ? 'UI/UX design' : 'تصميم الواجهات'}</Link></li>
              <li><Link className="transition hover:text-white" to={`${prefix}/maintenance-support/`}>{isEnglish ? 'Maintenance & support' : 'الصيانة والدعم'}</Link></li>
            </ul>
          </nav>
          <nav aria-label={isEnglish ? 'Company' : 'الشركة'}>
            <h2 className="mb-4 text-sm font-extrabold uppercase tracking-[0.1em] text-orange-300">
              {isEnglish ? 'Company' : 'الشركة'}
            </h2>
            <ul className="space-y-3 text-sm text-stone-400">
              <li><Link className="transition hover:text-white" to={`${prefix}/qoura/`}>Qoura</Link></li>
              <li><Link className="transition hover:text-white" to={`${prefix}/blog/`}>{isEnglish ? 'Insights' : 'المدونة'}</Link></li>
              <li><Link className="transition hover:text-white" to={`${prefix}/about/`}>{isEnglish ? 'About us' : 'من نحن'}</Link></li>
              <li><Link className="transition hover:text-white" to={`${prefix}/privacy/`}>{isEnglish ? 'Privacy' : 'سياسة الخصوصية'}</Link></li>
              <li><Link className="transition hover:text-white" to={`${prefix}/terms/`}>{isEnglish ? 'Terms' : 'شروط التعاقد'}</Link></li>
            </ul>
          </nav>
        </div>
        <div className="container-koura mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-stone-500">
          <span>{isEnglish ? '© 2026 KOURA — Software Solutions' : '© 2026 KOURA — قوره للبرمجيات'}</span>
          <span className="gradient-text-orange font-bold">{isEnglish ? 'Built in 3D · Egypt' : 'تجربة ثلاثية الأبعاد · مصر'}</span>
        </div>
      </footer>
    </div>
  )
}
