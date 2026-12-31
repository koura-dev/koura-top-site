import { Link, Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Menu, Send, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'

export function PublicLayout() {
  const [open, setOpen] = useState(false)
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
    <div className="min-h-screen bg-white text-[#0a0e19]">
      <header className="koura-header fixed inset-x-0 top-0 z-50">
        <div className="container-koura flex h-[76px] items-center gap-3">
          <Link to={`${prefix}/`} className="koura-logo" aria-label="KOURA — الرئيسية" dir="ltr">
            <svg width="46" height="26" viewBox="0 0 648 370" aria-hidden="true" fill="#F97316">
              <path d="M184 276L284 363H445L271 203ZM479 51L417 103L521 192L417 281L477 333L640 192ZM454 7H304L130 162L129 8H7V362H129L130 280Z"/>
            </svg>
            <span>KOURA</span>
          </Link>
          <nav className="koura-nav mr-auto hidden items-center gap-7 lg:flex" aria-label={isEnglish ? 'Main navigation' : 'القائمة الرئيسية'}>
            {navItems.map((item) => (
              <a
                key={item.to}
                href={item.to}
                className=""
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="https://wa.me/201145237482"
            target="_blank"
            rel="noopener"
            className="koura-primary hidden sm:flex"
          >
            {isEnglish ? 'Start a project' : 'ابدأ مشروعك'}
            <Send size={16} />
          </a>
          <Link
            to={isEnglish ? '/ar/' : '/en/'}
            className="grid h-11 min-w-11 place-items-center border border-[#dbe3ec] px-3 text-xs font-extrabold"
            lang={isEnglish ? 'ar' : 'en'}
          >
            {isEnglish ? 'AR' : 'EN'}
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center border border-white/20 lg:hidden"
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[76px] z-40 flex flex-col gap-1 bg-white px-5 py-5 text-koura-ink lg:hidden">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="border-b border-white/10 py-4 text-xl font-bold"
            >
              {item.label}
            </Link>
          ))}
          <a
            href="https://wa.me/201145237482"
            target="_blank"
            rel="noopener"
            className="mt-5 flex h-12 items-center justify-center gap-2 bg-koura-orange font-extrabold text-koura-ink"
          >
            {isEnglish ? 'Start a project' : 'ابدأ مشروعك'}
          </a>
        </div>
      )}

      <main className="pt-[76px]">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 bg-[#111827] py-14 text-white">
        <div className="container-koura grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link to="/ar/" className="flex items-center gap-3">
              <img src="/assets/img/badge-64.png" alt="" width="44" height="44" />
              <b className="text-xl">KOURA</b>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-8 text-white/65">{isEnglish ? 'We turn business requirements into reliable websites, applications and custom systems.' : 'نحوّل احتياجات الأعمال إلى مواقع وتطبيقات وأنظمة برمجية موثوقة.'}</p>
            <div className="mt-5 flex gap-2">
              <a className="grid size-10 place-items-center border border-white/15" href="https://www.facebook.com/share/1Dnbn1jvce/" target="_blank" rel="noopener" aria-label="فيسبوك">ف</a>
              <a className="grid size-10 place-items-center border border-white/15" href="https://www.linkedin.com/in/mohmed-koura-56662b423" target="_blank" rel="noopener" aria-label="لينكدإن">in</a>
              <a className="grid size-10 place-items-center border border-white/15" href="https://www.instagram.com/kourasoftware" target="_blank" rel="noopener" aria-label="إنستجرام">ان</a>
            </div>
          </div>
          <nav aria-label="الخدمات">
            <h2 className="mb-4 font-extrabold">{isEnglish ? 'Services' : 'الخدمات'}</h2>
            <ul className="space-y-3 text-sm text-white/70">
              <li><Link to={`${prefix}/web-development/`}>{isEnglish ? 'Website development' : 'تطوير المواقع'}</Link></li>
              <li><Link to={`${prefix}/mobile-apps/`}>{isEnglish ? 'Mobile applications' : 'تطبيقات الموبايل'}</Link></li>
              <li><Link to={`${prefix}/custom-software/`}>{isEnglish ? 'Custom software' : 'أنظمة مخصصة'}</Link></li>
              <li><Link to={`${prefix}/ui-ux-design/`}>{isEnglish ? 'UI/UX design' : 'تصميم الواجهات'}</Link></li>
              <li><Link to={`${prefix}/maintenance-support/`}>{isEnglish ? 'Maintenance & support' : 'الصيانة والدعم'}</Link></li>
            </ul>
          </nav>
          <nav aria-label="الشركة">
            <h2 className="mb-4 font-extrabold">{isEnglish ? 'Company' : 'الشركة'}</h2>
            <ul className="space-y-3 text-sm text-white/70">
              <li><Link to={`${prefix}/qoura/`}>Qoura</Link></li>
              <li><Link to={`${prefix}/blog/`}>{isEnglish ? 'Insights' : 'المدونة'}</Link></li>
              <li><Link to={`${prefix}/founder/`}>{isEnglish ? 'CEO & Founder' : 'المدير التنفيذي'}</Link></li>
              <li><Link to={`${prefix}/privacy/`}>{isEnglish ? 'Privacy' : 'سياسة الخصوصية'}</Link></li>
              <li><Link to={`${prefix}/terms/`}>{isEnglish ? 'Terms' : 'شروط التعاقد'}</Link></li>
            </ul>
          </nav>
        </div>
        <div className="container-koura mt-10 border-t border-white/10 pt-6 text-xs text-white/45">© 2026 KOURA — قوره للبرمجيات</div>
      </footer>
    </div>
  )
}
