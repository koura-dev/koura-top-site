import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { LayoutDashboard, LogOut, Mail, Settings, FileText, Menu } from 'lucide-react'
import { api } from '../../services/api'
import { InquiriesTab, OverviewTab, PostsTab, SettingsTab } from './AdminTabs'

type Tab = 'overview' | 'inquiries' | 'posts' | 'settings'


const tabLabels: Record<Tab, string> = {
  overview: 'نظرة عامة',
  inquiries: 'طلبات العملاء',
  posts: 'مقالات المدونة',
  settings: 'إعدادات الموقع',
}

export function AdminApp() {
  const [booting, setBooting] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [needsSetup, setNeedsSetup] = useState(false)
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null)
  const [authError, setAuthError] = useState('')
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
      const me = await api<{ authenticated: boolean; needsSetup: boolean; user: { name?: string; email?: string } | null }>('/api/auth/me')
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

  if (booting) {
    return <div className="grid min-h-screen place-items-center bg-[#070b14] text-white">جارٍ تحميل لوحة التحكم...</div>
  }

  if (!authenticated) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#070b14] px-4 text-white">
        <div className="w-full max-w-md border border-white/10 bg-[#0d1423] p-6">
          <div className="mb-6 flex items-center gap-3">
            <img src="/assets/img/badge-64.png" alt="" width="42" height="42" />
            <div><b>KOURA</b><div className="text-xs text-white/55">لوحة التحكم</div></div>
          </div>
          {authError && <p role="alert" className="mb-4 border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{authError}</p>}
          {needsSetup ? (
            <form onSubmit={setup} className="grid gap-4">
              <h1 className="text-2xl font-extrabold">إعداد حساب الأدمن الأول</h1>
              <label className="grid gap-2 text-sm"><span>الاسم</span><input name="name" required className="h-12 border border-white/15 bg-[#090f1c] px-3" /></label>
              <label className="grid gap-2 text-sm"><span>البريد الإلكتروني</span><input name="email" type="email" required className="h-12 border border-white/15 bg-[#090f1c] px-3" /></label>
              <label className="grid gap-2 text-sm"><span>كلمة المرور</span><input name="password" type="password" required minLength={8} className="h-12 border border-white/15 bg-[#090f1c] px-3" /></label>
              <button className="h-12 bg-koura-orange font-extrabold text-koura-ink">إنشاء الحساب</button>
            </form>
          ) : (
            <form onSubmit={login} className="grid gap-4">
              <h1 className="text-2xl font-extrabold">تسجيل الدخول</h1>
              <label className="grid gap-2 text-sm"><span>البريد الإلكتروني</span><input name="email" type="email" required className="h-12 border border-white/15 bg-[#090f1c] px-3" /></label>
              <label className="grid gap-2 text-sm"><span>كلمة المرور</span><input name="password" type="password" required className="h-12 border border-white/15 bg-[#090f1c] px-3" /></label>
              <button className="h-12 bg-koura-orange font-extrabold text-koura-ink">دخول</button>
            </form>
          )}
        </div>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-[#e6edf7]" dir="rtl">
      {menuOpen && <button aria-label="إغلاق القائمة" className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMenuOpen(false)} />}
      <aside className={`fixed inset-y-0 right-0 z-50 w-[250px] border-l border-white/10 bg-[#0d1423] p-4 transition-transform lg:translate-x-0 ${menuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="mb-8 flex items-center gap-3">
          <img src="/assets/img/badge-64.png" alt="" width="36" height="36" />
          <b>KOURA</b>
        </div>
        <nav className="grid gap-2">
          {([
            ['overview', LayoutDashboard, 'نظرة عامة'],
            ['inquiries', Mail, 'طلبات العملاء'],
            ['posts', FileText, 'مقالات المدونة'],
            ['settings', Settings, 'إعدادات الموقع'],
          ] as [Tab, typeof LayoutDashboard, string][]).map(([tab, Icon, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => { setActiveTab(tab); setMenuOpen(false) }}
              className={`flex h-11 items-center gap-3 px-3 text-right font-bold ${activeTab === tab ? 'bg-koura-orange/12 text-koura-orange' : 'text-white/65 hover:text-white'}`}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
        <div className="absolute inset-x-4 bottom-5 grid gap-3">
          <div className="border-t border-white/10 pt-4 text-xs">
            <b className="block">{user?.name || 'المشرف'}</b>
            <span className="text-white/55">{user?.email}</span>
          </div>
          <button type="button" onClick={logout} className="flex h-10 items-center justify-center gap-2 border border-red-400/30 text-sm text-red-200"><LogOut size={16} />تسجيل الخروج</button>
        </div>
      </aside>

      <main className="lg:mr-[250px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-white/10 bg-[#070b14]/95 px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" className="grid size-10 place-items-center border border-white/10 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة"><Menu size={18} /></button>
            <h1 className="font-extrabold">{tabLabels[activeTab]}</h1>
          </div>
          <a href="/ar/" target="_blank" rel="noopener" className="border border-white/15 px-4 py-2 text-sm">عرض الموقع</a>
        </header>
        <div className="p-4 lg:p-8">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'inquiries' && <InquiriesTab />}
          {activeTab === 'posts' && <PostsTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </div>
      </main>
    </div>
  )
}
