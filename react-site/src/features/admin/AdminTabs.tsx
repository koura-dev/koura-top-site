import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Download, RefreshCw, Search } from 'lucide-react'
import { api } from '../../services/api'

type Inquiry = {
  id: number
  name: string
  whatsapp: string
  project_type?: string
  project_size?: string
  languages?: string
  details?: string
  status: 'new' | 'contacted' | 'won' | 'archived'
  notes?: string
  created_at: string
}

type Post = {
  id: number
  slug: string
  title_ar: string
  excerpt_ar: string
  status: 'draft' | 'published'
  published_at?: string
}

export function OverviewTab() {
  const [data, setData] = useState<any>(null)
  const load = () => api<any>('/api/admin/overview').then(setData).catch(() => setData(null))
  useEffect(() => { load() }, [])
  const stats = data?.stats || {}
  return (
    <div className="grid gap-6">
      <div className="flex justify-end"><button onClick={load} className="flex h-10 items-center gap-2 border border-white/15 px-3 text-sm"><RefreshCw size={15} />تحديث</button></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[['إجمالي الطلبات', stats.totalInquiries || 0], ['طلبات جديدة', stats.newInquiries || 0], ['مقالات منشورة', stats.publishedPosts || 0], ['مسودات', stats.draftPosts || 0]].map(([label, value]) => (
          <div key={String(label)} className="border border-white/10 bg-[#0d1423] p-5"><span className="text-sm text-white/55">{label}</span><b className="mt-3 block text-3xl">{value}</b></div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border border-white/10 bg-[#0d1423] p-5"><h2 className="mb-4 font-extrabold">أحدث الطلبات</h2>{data?.recentInquiries?.length ? data.recentInquiries.map((item: any) => <div key={item.id} className="border-b border-white/8 py-3">{item.name}</div>) : <p className="text-sm text-white/50">لا توجد طلبات بعد.</p>}</section>
        <section className="border border-white/10 bg-[#0d1423] p-5"><h2 className="mb-4 font-extrabold">آخر النشاطات</h2>{data?.recentLogs?.length ? data.recentLogs.map((item: any) => <div key={item.id} className="border-b border-white/8 py-3 text-sm">{item.action} · {item.entity}</div>) : <p className="text-sm text-white/50">لا يوجد نشاط مسجل بعد.</p>}</section>
      </div>
    </div>
  )
}

export function InquiriesTab() {
  const [items, setItems] = useState<Inquiry[]>([])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [message, setMessage] = useState('')

  const load = async () => {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (status) params.set('status', status)
    try {
      const data = await api<{ inquiries: Inquiry[] }>(`/api/admin/inquiries${params.size ? `?${params}` : ''}`)
      setItems(data.inquiries)
      setMessage('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر تحميل الطلبات.')
    }
  }

  useEffect(() => { load() }, [])

  const update = async (item: Inquiry, nextStatus: Inquiry['status'], nextNotes: string) => {
    await api(`/api/admin/inquiries/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus, notes: nextNotes }),
    })
    await load()
  }

  const remove = async (id: number) => {
    if (!window.confirm('هل تريد حذف هذا الطلب؟')) return
    await api(`/api/admin/inquiries/${id}`, { method: 'DELETE' })
    await load()
  }

  const exportCsv = () => {
    if (!items.length) return
    const columns = ['id', 'name', 'whatsapp', 'project_type', 'project_size', 'languages', 'status', 'details', 'notes', 'created_at']
    const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`
    const csv = [columns.join(','), ...items.map((row) => columns.map((column) => escape((row as unknown as Record<string, unknown>)[column])).join(','))].join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'koura-inquiries.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
        <label className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && load()} className="h-11 w-full border border-white/10 bg-[#0d1423] pr-10 pl-3" placeholder="ابحث بالاسم أو واتساب أو نوع المشروع" />
        </label>
        <select value={status} onChange={(event) => { setStatus(event.target.value); }} className="h-11 border border-white/10 bg-[#0d1423] px-3">
          <option value="">كل الحالات</option>
          <option value="new">جديد</option>
          <option value="contacted">قيد المتابعة</option>
          <option value="won">تم الاتفاق</option>
          <option value="archived">مؤرشف</option>
        </select>
        <div className="flex gap-2">
          <button onClick={load} className="h-11 border border-white/15 px-4">بحث</button>
          <button onClick={exportCsv} className="flex h-11 items-center gap-2 border border-white/15 px-4"><Download size={16} />تصدير CSV</button>
        </div>
      </div>
      {message && <p role="alert" className="text-sm text-red-300">{message}</p>}
      <div className="grid gap-3">
        {items.map((item) => (
          <InquiryCard key={item.id} item={item} onUpdate={update} onRemove={remove} />
        ))}
        {!items.length && <p className="border border-white/10 p-6 text-center text-sm text-white/45">لا توجد طلبات مطابقة.</p>}
      </div>
    </div>
  )
}

function InquiryCard({ item, onUpdate, onRemove }: { item: Inquiry; onUpdate: (item: Inquiry, status: Inquiry['status'], notes: string) => Promise<void>; onRemove: (id: number) => Promise<void> }) {
  const [status, setStatus] = useState(item.status)
  const [notes, setNotes] = useState(item.notes || '')
  return (
    <article className="border border-white/10 bg-[#0d1423] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="font-extrabold">{item.name}</h2><p className="mt-1 text-sm text-white/50" dir="ltr">{item.whatsapp}</p></div>
        <span className="border border-white/15 px-3 py-1 text-xs">{item.status}</span>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-white/65 md:grid-cols-3">
        <span>النوع: {item.project_type || '—'}</span>
        <span>الحجم: {item.project_size || '—'}</span>
        <span>اللغات: {item.languages || '—'}</span>
      </div>
      {item.details && <p className="mt-3 text-sm leading-7 text-white/70">{item.details}</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-[180px_1fr_auto_auto]">
        <select value={status} onChange={(event) => setStatus(event.target.value as Inquiry['status'])} className="h-10 border border-white/10 bg-[#090f1c] px-3">
          <option value="new">جديد</option><option value="contacted">قيد المتابعة</option><option value="won">تم الاتفاق</option><option value="archived">مؤرشف</option>
        </select>
        <input value={notes} onChange={(event) => setNotes(event.target.value)} className="h-10 border border-white/10 bg-[#090f1c] px-3" placeholder="ملاحظة داخلية" />
        <button onClick={() => onUpdate(item, status, notes)} className="h-10 bg-koura-orange px-4 font-bold text-koura-ink">حفظ</button>
        <button onClick={() => onRemove(item.id)} className="h-10 border border-red-400/30 px-4 text-red-200">حذف</button>
      </div>
    </article>
  )
}

export function PostsTab() {
  const [posts, setPosts] = useState<Post[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [message, setMessage] = useState('')

  const load = async () => {
    try {
      const data = await api<{ posts: Post[] }>('/api/admin/posts')
      setPosts(data.posts)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر تحميل المقالات.')
    }
  }
  useEffect(() => { load() }, [])

  const reset = () => { setEditingId(null); setTitle(''); setSlug(''); setExcerpt(''); setStatus('draft') }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await api(editingId ? `/api/admin/posts/${editingId}` : '/api/admin/posts', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify({ title_ar: title, slug, excerpt_ar: excerpt, status }),
      })
      reset()
      await load()
      setMessage('تم حفظ المقال.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حفظ المقال.')
    }
  }

  const edit = (post: Post) => {
    setEditingId(post.id); setTitle(post.title_ar); setSlug(post.slug); setExcerpt(post.excerpt_ar); setStatus(post.status)
  }

  const remove = async (id: number) => {
    if (!window.confirm('هل تريد حذف هذا المقال؟')) return
    await api(`/api/admin/posts/${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <form onSubmit={save} className="grid h-fit gap-3 border border-white/10 bg-[#0d1423] p-5">
        <h2 className="mb-2 font-extrabold">{editingId ? 'تعديل المقال' : 'إضافة مقال جديد'}</h2>
        <input value={title} onChange={(event) => setTitle(event.target.value)} required className="h-11 border border-white/10 bg-[#090f1c] px-3" placeholder="العنوان بالعربية" />
        <input value={slug} onChange={(event) => setSlug(event.target.value)} required dir="ltr" className="h-11 border border-white/10 bg-[#090f1c] px-3" placeholder="arabic-article-slug" />
        <textarea value={excerpt} onChange={(event) => setExcerpt(event.target.value)} rows={4} className="border border-white/10 bg-[#090f1c] p-3" placeholder="ملخص المقال" />
        <select value={status} onChange={(event) => setStatus(event.target.value as 'draft' | 'published')} className="h-11 border border-white/10 bg-[#090f1c] px-3"><option value="draft">مسودة</option><option value="published">منشور</option></select>
        <div className="flex gap-2"><button className="h-11 flex-1 bg-koura-orange font-bold text-koura-ink">حفظ المقال</button>{editingId && <button type="button" onClick={reset} className="h-11 border border-white/15 px-4">إلغاء</button>}</div>
      </form>
      <div className="grid content-start gap-3">
        {message && <p className="text-sm text-white/65">{message}</p>}
        {posts.map((post) => (
          <article key={post.id} className="border border-white/10 bg-[#0d1423] p-5">
            <div className="flex justify-between gap-4"><h2 className="font-extrabold">{post.title_ar}</h2><span className="text-xs text-koura-orange">{post.status === 'published' ? 'منشور' : 'مسودة'}</span></div>
            <p className="mt-2 text-sm text-white/55" dir="ltr">Slug: {post.slug}</p>
            {post.excerpt_ar && <p className="mt-3 text-sm leading-7 text-white/65">{post.excerpt_ar}</p>}
            <div className="mt-4 flex gap-2"><button onClick={() => edit(post)} className="h-9 border border-white/15 px-3 text-sm">تعديل</button><button onClick={() => remove(post.id)} className="h-9 border border-red-400/30 px-3 text-sm text-red-200">حذف</button></div>
          </article>
        ))}
      </div>
    </div>
  )
}

export function SettingsTab() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const load = async () => {
    try {
      const data = await api<{ settings: Record<string, string> }>('/api/admin/settings')
      setSettings(data.settings)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر تحميل الإعدادات.')
    }
  }
  useEffect(() => { load() }, [])

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ settings }) })
      setMessage('تم حفظ الإعدادات.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حفظ الإعدادات.')
    }
  }
  const set = (key: string, value: string) => setSettings((current) => ({ ...current, [key]: value }))

  return (
    <form onSubmit={save} className="grid max-w-3xl gap-4 border border-white/10 bg-[#0d1423] p-5 md:grid-cols-2">
      <label className="grid gap-2 text-sm">رقم واتساب (دولي)<input dir="ltr" value={settings.whatsapp || ''} onChange={(event) => set('whatsapp', event.target.value)} className="h-11 border border-white/10 bg-[#090f1c] px-3" /></label>
      <label className="grid gap-2 text-sm">رقم الهاتف للعرض<input dir="ltr" value={settings.phone_display || ''} onChange={(event) => set('phone_display', event.target.value)} className="h-11 border border-white/10 bg-[#090f1c] px-3" /></label>
      <label className="grid gap-2 text-sm">البريد الإلكتروني<input dir="ltr" type="email" value={settings.email || ''} onChange={(event) => set('email', event.target.value)} className="h-11 border border-white/10 bg-[#090f1c] px-3" /></label>
      <label className="grid gap-2 text-sm">عرض أسعار البداية<select value={settings.show_starting_prices || 'false'} onChange={(event) => set('show_starting_prices', event.target.value)} className="h-11 border border-white/10 bg-[#090f1c] px-3"><option value="false">مخفي</option><option value="true">ظاهر</option></select></label>
      <label className="grid gap-2 text-sm md:col-span-2">الموقع (عربي)<input value={settings.location_ar || ''} onChange={(event) => set('location_ar', event.target.value)} className="h-11 border border-white/10 bg-[#090f1c] px-3" /></label>
      <label className="grid gap-2 text-sm md:col-span-2">شريط إعلان أعلى الموقع<input value={settings.announcement_ar || ''} onChange={(event) => set('announcement_ar', event.target.value)} className="h-11 border border-white/10 bg-[#090f1c] px-3" /></label>
      {message && <p className="text-sm text-white/65 md:col-span-2">{message}</p>}
      <button className="h-11 bg-koura-orange font-bold text-koura-ink md:col-span-2">حفظ الإعدادات</button>
    </form>
  )
}
