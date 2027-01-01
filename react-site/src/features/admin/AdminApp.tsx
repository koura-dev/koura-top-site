import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { LayoutDashboard, LogOut, Mail, Settings, FileText, Menu, X, Briefcase, Image, ExternalLink, Search } from 'lucide-react'
import { api } from '../../services/api'
import { AccountsTab, AdsTab, InquiriesTab, MediaTab, OverviewTab, PagesTab, PostsTab, ProjectsTab, SeoTab, SettingsTab } from './AdminTabs'

type Tab = 'overview' | 'inquiries' | 'projects' | 'posts' | 'media' | 'ads' | 'pages' | 'seo' | 'accounts' | 'settings'

const tabLabels: Record<Tab, string> = {
  overview: 'نظرة عامة',
  inquiries: 'طلبات العملاء',
  projects: 'المشاريع',
  posts: 'مقالات المدونة',
  media: 'الصور',
  ads: 'الإعلانات',
  pages: 'الصفحات',
  seo: 'SEO',
  accounts: 'الحسابات',
  settings: 'إعدادات الموقع',
}

export function AdminApp() {
  const [booting, setBooting] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [needsSetup, setNeedsSetup] = useState(false)
  const [user, setUser] = useState<{
    name?: string
    email?: string
    role?: string
    permissions?: string[]
  } | null>(null)
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [resetToken] = useState(() => {
    if (typeof window === 'undefined') return ''
    return new URLSearchParams(window.location.search).get('reset') || ''
  })
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
    boot()
  }, [])

  async function boot() {
    setBooting(true)
    try {
      const health = await api<{ dbBound: boolean; needsSetup: boolean }>('/api/health')
      if (!health.dbBound) throw new Error('قاعدة بيانات D1 غير مربوطة.')
      const me = await api<{ authenticated: boolean; needsSetup: boolean; user: { name?: string; email?: string; role?: string; permissions?: string[] } | null }>('/api/auth/me')
      setNeedsSetup(me.needsSetup)
      setAuthenticated(me.authenticated)
      setUser(me.user)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'تعذر الاتصال باللوحة.')
      setNeedsSetup(false)
    } finally {
      setBooting(false)
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthError('')
    const form = new FormData(event.currentTarget)
    try {
      const data = await api<{ user: { name?: string; email?: string } }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      })
      setAuthenticated(true)
      setUser(data.user)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'تعذر تسجيل الدخول.')
    }
  }

  async function setup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthError('')
    const form = new FormData(event.currentTarget)
    try {
      const data = await api<{ user: { name?: string; email?: string } }>('/api/auth/setup', {
        method: 'POST',
        body: JSON.stringify({ name: form.get('name'), email: form.get('email'), password: form.get('password') }),
      })
      setNeedsSetup(false)
      setAuthenticated(true)
      setUser(data.user)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'تعذر إنشاء الحساب.')
    }
  }

  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST' })
    } catch {
      // The local UI exits even if the logout request cannot reach the server.
    }
    setAuthenticated(false)
    setUser(null)
  }

  const submitReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError('')
    const form = new FormData(event.currentTarget)
    try {
      await api('/api/auth/reset', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, password: String(form.get('password') || '') }),
      })
      setAuthNotice('تم تغيير كلمة المرور. سجّل الدخول من جديد.')
      window.history.replaceState({}, '', '/admin/')
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'تعذر تغيير كلمة المرور.')
    }
  }

  if (booting) {
    return <div className="grid min-h-screen place-items-center bg-[#09090d] text-white">جارٍ تحميل لوحة التحكم...</div>
  }

  if (!authenticated) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#09090d] px-4 text-white">
        <div className="glass-panel w-full max-w-md rounded-3xl p-7">
          <div className="mb-6 flex items-center gap-3">
            <img src="/assets/img/badge-64.png" alt="KOURA" width="42" height="42" className="rounded-xl" />
            <div><b className="gradient-text-orange text-lg">KOURA</b><div className="text-xs text-stone-400">لوحة التحكم</div></div>
          </div>
          {authError && <p role="alert" className="mb-4 rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">{authError}</p>}
          {authNotice && <p className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">{authNotice}</p>}
          {resetToken && (
            <form onSubmit={submitReset} className="mb-6 grid gap-4 rounded-2xl border border-orange-400/20 p-4">
              <h2 className="text-lg font-extrabold">كلمة مرور جديدة</h2>
              <label className="grid gap-2 text-sm text-stone-200"><span>كلمة المرور الجديدة</span><input name="password" type="password" required minLength={8} className="h-12 rounded-xl border border-white/15 bg-[#100c0a] px-3 outline-none focus:border-orange-400" /></label>
              <button className="koura-primary w-full">حفظ كلمة المرور</button>
            </form>
          )}
          {needsSetup ? (
            <form onSubmit={setup} className="grid gap-4">
              <h1 className="text-2xl font-extrabold">إعداد حساب الأدمن الأول</h1>
              <label className="grid gap-2 text-sm text-stone-200"><span>الاسم</span><input name="name" required className="h-12 rounded-xl border border-white/15 bg-[#100c0a] px-3 outline-none focus:border-orange-400" /></label>
              <label className="grid gap-2 text-sm text-stone-200"><span>البريد الإلكتروني</span><input name="email" type="email" required className="h-12 rounded-xl border border-white/15 bg-[#100c0a] px-3 outline-none focus:border-orange-400" /></label>
              <label className="grid gap-2 text-sm text-stone-200"><span>كلمة المرور</span><input name="password" type="password" required minLength={8} className="h-12 rounded-xl border border-white/15 bg-[#100c0a] px-3 outline-none focus:border-orange-400" /></label>
              <button className="koura-primary w-full">إنشاء الحساب</button>
            </form>
          ) : (
            <form onSubmit={login} className="grid gap-4">
              <h1 className="text-2xl font-extrabold">تسجيل الدخول</h1>
              <label className="grid gap-2 text-sm text-stone-200"><span>البريد الإلكتروني</span><input name="email" type="email" required className="h-12 rounded-xl border border-white/15 bg-[#100c0a] px-3 outline-none focus:border-orange-400" /></label>
              <label className="grid gap-2 text-sm text-stone-200"><span>كلمة المرور</span><input name="password" type="password" required className="h-12 rounded-xl border border-white/15 bg-[#100c0a] px-3 outline-none focus:border-orange-400" /></label>
              <button className="koura-primary w-full">دخول</button>
              <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs leading-6 text-stone-400">
                إرسال البريد من الموقع مش مفعّل حاليًا، فمفيش رابط استعادة بالبريد.
                لو نسيت كلمة المرور وأنت مسجّل الدخول على جهاز، غيّرها من تبويب «الحسابات».
                لو مش مسجّل الدخول على أي جهاز، تواصل مع فريق KOURA على واتساب +201145237482.
              </p>
            </form>
          )}
        </div>
      </main>
    )
  }

  // The owner sees everything. A restricted admin sees only their sections and
  // never the accounts screen; the server enforces the same list.
  const isOwner = user?.role === 'owner'
  const granted = user?.permissions || []
  const allowedTabs: Tab[] = isOwner
    ? ['overview', 'inquiries', 'projects', 'posts', 'media', 'ads', 'pages', 'seo', 'accounts', 'settings']
    : (['overview', 'inquiries', 'projects', 'posts', 'media', 'ads', 'pages', 'seo', 'settings'] as Tab[]).filter((tab) =>
        granted.includes(tab),
      )

  return (
    <div className="min-h-screen bg-[#09090d] text-stone-100" dir="rtl">
      {menuOpen && <button aria-label="إغلاق القائمة" className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setMenuOpen(false)} />}
      <aside className={`fixed inset-y-0 right-0 z-50 w-[260px] border-l border-orange-400/15 bg-[#120e0b] p-4 transition-transform lg:translate-x-0 ${menuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          aria-label="إغلاق القائمة"
          className="absolute left-3 top-3 grid size-10 place-items-center rounded-xl border border-white/15 text-stone-300 lg:hidden"
        >
          <X size={18} />
        </button>
        <div className="mb-8 flex items-center gap-3 px-2">
          <img src="/assets/img/badge-64.png" alt="KOURA" width="36" height="36" className="rounded-xl" />
          <b className="gradient-text-orange text-lg tracking-wider">KOURA</b>
        </div>
        <nav className="grid gap-1.5">
          {([
            ['overview', LayoutDashboard, 'نظرة عامة'],
            ['inquiries', Mail, 'طلبات العملاء'],
            ['projects', Briefcase, 'المشاريع'],
            ['posts', FileText, 'مقالات المدونة'],
            ['media', Image, 'الصور'],
            ['ads', ExternalLink, 'الإعلانات'],
            ['pages', FileText, 'الصفحات'],
            ['seo', Search, 'SEO'],
            ['accounts', Settings, 'الحسابات'],
            ['settings', Settings, 'إعدادات الموقع'],
          ] as [Tab, typeof LayoutDashboard, string][])
            .filter(([tab]) => allowedTabs.includes(tab))
            .map(([tab, Icon, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => { setActiveTab(tab); setMenuOpen(false) }}
              className={`flex h-11 items-center gap-3 rounded-xl px-3.5 text-right text-sm font-bold transition ${
                activeTab === tab
                  ? 'border border-orange-400/35 bg-orange-500/15 text-orange-300'
                  : 'border border-transparent text-stone-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
        <div className="absolute inset-x-4 bottom-5 grid gap-3">
          <div className="border-t border-white/10 pt-4 text-xs">
            <b className="block text-white">{user?.name || 'المشرف'}</b>
            <span className="text-stone-400">{user?.email}</span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 text-sm font-bold text-rose-200 transition hover:bg-rose-500/20"
          >
            <LogOut size={16} />تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="lg:mr-[260px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-white/10 bg-[#09090d]/90 px-4 backdrop-blur-xl lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" className="grid size-10 place-items-center rounded-xl border border-white/10 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة"><Menu size={18} /></button>
            <h1 className="text-lg font-extrabold text-white">{tabLabels[activeTab]}</h1>
          </div>
          <a href="/ar/" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-sm font-bold text-orange-300 transition hover:bg-orange-500/20">عرض الموقع</a>
        </header>
        <div className="p-4 lg:p-8">
          {activeTab === 'overview' && allowedTabs.includes('overview') && <OverviewTab />}
          {activeTab === 'inquiries' && allowedTabs.includes('inquiries') && <InquiriesTab />}
          {activeTab === 'media' && allowedTabs.includes('media') && <MediaTab />}
          {activeTab === 'ads' && allowedTabs.includes('ads') && <AdsTab />}
          {activeTab === 'pages' && allowedTabs.includes('pages') && <PagesTab />}
          {activeTab === 'seo' && allowedTabs.includes('seo') && <SeoTab />}
          {activeTab === 'accounts' && allowedTabs.includes('accounts') && <AccountsTab />}
          {activeTab === 'projects' && allowedTabs.includes('projects') && <ProjectsTab />}
          {activeTab === 'posts' && allowedTabs.includes('posts') && <PostsTab />}
          {activeTab === 'settings' && allowedTabs.includes('settings') && <SettingsTab />}
        </div>
      </main>
    </div>
  )
}
