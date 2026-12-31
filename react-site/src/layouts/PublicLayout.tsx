import { Link, Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Menu, Phone, Send, X } from 'lucide-react'

const navItems = [
  { label: 'الرئيسية', to: '/ar/' },
  { label: 'من نحن', to: '/ar/#about' },
  { label: 'الخدمات', to: '/ar/#services' },
  { label: 'أعمالنا', to: '/ar/#work' },
  { label: 'تواصل', to: '/ar/#contact' },
]

export function PublicLayout() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
  }, [])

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
      <header className="glass-header fixed inset-x-0 top-0 z-50 border-b border-white/10 text-white">
        <div className="container-koura flex h-[76px] items-center gap-3">
          <Link to="/ar/" className="flex items-center gap-3" aria-label="KOURA — الرئيسية">
            <img src="/assets/img/badge-64.png" alt="" width="38" height="38" />
            <span className="text-xl font-extrabold tracking-[0.08em]">KOURA</span>
          </Link>
          <nav className="mr-auto hidden items-center gap-7 lg:flex" aria-label="القائمة الرئيسية">
            {navItems.map((item) => (
              <a
                key={item.to}
                href={item.to}
                className="border-b-2 border-transparent py-2 text-[15px] font-bold text-white/75 transition hover:border-koura-orange hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="tel:+201145237482"
            className="grid size-11 place-items-center border border-white/20 transition hover:border-koura-orange"
            aria-label="اتصل بـ KOURA"
          >
            <Phone size={18} />
          </a>
          <a
            href="https://wa.me/201145237482"
            target="_blank"
            rel="noopener"
            className="hidden h-11 items-center gap-2 bg-koura-orange px-5 text-sm font-extrabold text-koura-ink sm:flex"
          >
            ابدأ مشروعك
            <Send size={16} />
          </a>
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
        <div className="fixed inset-x-0 bottom-0 top-[76px] z-40 flex flex-col gap-1 bg-koura-ink px-5 py-5 text-white lg:hidden">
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
            ابدأ مشروعك
          </a>
        </div>
      )}

      <main className="pt-[76px]">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 bg-koura-ink py-12 text-white">
        <div className="container-koura grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link to="/ar/" className="flex items-center gap-3">
              <img src="/assets/img/badge-64.png" alt="" width="44" height="44" />
              <b className="text-xl">KOURA</b>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-8 text-white/65">نحوّل الأفكار إلى حلول رقمية للمواقع والتطبيقات والأنظمة المخصصة.</p>
            <div className="mt-5 flex gap-2">
              <a className="grid size-10 place-items-center border border-white/15" href="https://www.facebook.com/share/1Dnbn1jvce/" target="_blank" rel="noopener" aria-label="فيسبوك">ف</a>
              <a className="grid size-10 place-items-center border border-white/15" href="https://www.linkedin.com/in/mohmed-koura-56662b423" target="_blank" rel="noopener" aria-label="لينكدإن">in</a>
              <a className="grid size-10 place-items-center border border-white/15" href="https://www.instagram.com/kourasoftware" target="_blank" rel="noopener" aria-label="إنستجرام">ان</a>
            </div>
          </div>
          <nav aria-label="الخدمات">
            <h2 className="mb-4 font-extrabold">الخدمات</h2>
            <ul className="space-y-3 text-sm text-white/70">
              <li><Link to="/ar/web-development/">تطوير المواقع</Link></li>
              <li><Link to="/ar/mobile-apps/">تطبيقات الموبايل</Link></li>
              <li><Link to="/ar/custom-software/">أنظمة مخصصة</Link></li>
              <li><Link to="/ar/ui-ux-design/">تصميم الواجهات</Link></li>
              <li><Link to="/ar/maintenance-support/">الصيانة والدعم</Link></li>
            </ul>
          </nav>
          <nav aria-label="الشركة">
            <h2 className="mb-4 font-extrabold">الشركة</h2>
            <ul className="space-y-3 text-sm text-white/70">
              <li><Link to="/ar/qoura/">Qoura</Link></li>
              <li><Link to="/ar/blog/">المدونة</Link></li>
              <li><Link to="/ar/founder/">المدير التنفيذي</Link></li>
              <li><Link to="/ar/privacy/">سياسة الخصوصية</Link></li>
              <li><Link to="/ar/terms/">شروط التعاقد</Link></li>
            </ul>
          </nav>
        </div>
        <div className="container-koura mt-10 border-t border-white/10 pt-6 text-xs text-white/45">© 2026 KOURA — قوره للبرمجيات</div>
      </footer>
    </div>
  )
}
