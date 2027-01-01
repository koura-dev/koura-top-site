import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Download, ExternalLink, RefreshCw, Search } from 'lucide-react'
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
  title_en?: string
  excerpt_ar: string
  excerpt_en?: string
  content_ar?: string
  content_en?: string
  cover_url?: string
  status: 'draft' | 'published'
  published_at?: string
  views?: number
}

type Project = {
  id: number
  slug: string
  name: string
  name_en?: string
  category_ar: string
  category_en?: string
  description_ar: string
  description_en?: string
  image_url?: string
  live_url?: string
  tech?: string
  status: 'draft' | 'published'
  sort_order?: number
}

const inputCls =
  'h-12 rounded-xl border border-white/15 bg-[#100c0a] px-3 text-sm text-white outline-none transition focus:border-orange-400'
const textareaCls =
  'rounded-xl border border-white/15 bg-[#100c0a] p-3 text-sm text-white outline-none transition focus:border-orange-400'
const cardCls = 'rounded-2xl border border-orange-400/15 bg-[#14100e] p-5'

export function OverviewTab() {
  const [data, setData] = useState<any>(null)
  const load = () => api<any>('/api/admin/overview').then(setData).catch(() => setData(null))
  useEffect(() => { load() }, [])
  const stats = data?.stats || {}
  return (
    <div className="grid gap-6">
      <div className="flex justify-end">
        <button onClick={load} className="flex h-10 items-center gap-2 rounded-xl border border-white/15 px-3.5 text-sm font-bold transition hover:border-orange-400/50 hover:text-orange-300">
          <RefreshCw size={15} />تحديث
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        {[
          ['إجمالي الطلبات', stats.totalInquiries || 0],
          ['طلبات جديدة', stats.newInquiries || 0],
          ['مشاريع منشورة', stats.publishedProjects || 0],
          ['مسودات مشاريع', stats.draftProjects || 0],
          ['مقالات منشورة', stats.publishedPosts || 0],
          ['مسودات مقالات', stats.draftPosts || 0],
        ].map(([label, value]) => (
          <div key={String(label)} className={cardCls}>
            <span className="text-sm text-stone-400">{label}</span>
            <b className="gradient-text-orange mt-2 block text-2xl font-extrabold sm:mt-3 sm:text-3xl">{value}</b>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={cardCls}>
          <h2 className="mb-4 font-extrabold text-white">أحدث الطلبات</h2>
          {data?.recentInquiries?.length
            ? data.recentInquiries.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between border-b border-white/8 py-3 text-sm">
                  <span className="font-bold text-white">{item.name}</span>
                  <span className="text-xs text-orange-300">{item.project_type || item.status}</span>
                </div>
              ))
            : <p className="text-sm text-stone-500">لا توجد طلبات بعد.</p>}
        </section>
        <section className={cardCls}>
          <h2 className="mb-4 font-extrabold text-white">آخر النشاطات</h2>
          {data?.recentLogs?.length
            ? data.recentLogs.map((item: any) => (
                <div key={item.id} className="border-b border-white/8 py-3 text-sm text-stone-300">
                  <span className="font-bold text-orange-300">{item.action}</span> · {item.entity}
                  {item.detail ? <span className="text-stone-500"> ({item.detail})</span> : null}
                </div>
              ))
            : <p className="text-sm text-stone-500">لا يوجد نشاط مسجل بعد.</p>}
        </section>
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
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500" size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && load()} className={`${inputCls} w-full pr-10`} placeholder="ابحث بالاسم أو واتساب أو نوع المشروع" />
        </label>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputCls}>
          <option value="">كل الحالات</option>
          <option value="new">جديد</option>
          <option value="contacted">قيد المتابعة</option>
          <option value="won">تم الاتفاق</option>
          <option value="archived">مؤرشف</option>
        </select>
        <div className="flex gap-2">
          <button onClick={load} className="h-11 rounded-xl border border-white/15 px-4 text-sm font-bold hover:border-orange-400/50">بحث</button>
          <button onClick={exportCsv} className="flex h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-bold hover:border-orange-400/50"><Download size={16} />تصدير CSV</button>
        </div>
      </div>
      {message && <p role="alert" className="text-sm text-rose-300">{message}</p>}
      <div className="grid gap-3">
        {items.map((item) => (
          <InquiryCard key={item.id} item={item} onUpdate={update} onRemove={remove} />
        ))}
        {!items.length && <p className="rounded-2xl border border-white/10 p-6 text-center text-sm text-stone-500">لا توجد طلبات مطابقة.</p>}
      </div>
    </div>
  )
}

function InquiryCard({ item, onUpdate, onRemove }: { item: Inquiry; onUpdate: (item: Inquiry, status: Inquiry['status'], notes: string) => Promise<void>; onRemove: (id: number) => Promise<void> }) {
  const [status, setStatus] = useState(item.status)
  const [notes, setNotes] = useState(item.notes || '')
  return (
    <article className={cardCls}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="font-extrabold text-white">{item.name}</h2><p className="mt-1 text-sm text-stone-400" dir="ltr">{item.whatsapp}</p></div>
        <span className="rounded-full border border-orange-400/35 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-300">{item.status}</span>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-stone-300 md:grid-cols-3">
        <span>النوع: {item.project_type || '—'}</span>
        <span>الحجم: {item.project_size || '—'}</span>
        <span>اللغات: {item.languages || '—'}</span>
      </div>
      {item.details && <p className="mt-3 text-sm leading-7 text-stone-300">{item.details}</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-[180px_1fr_auto_auto]">
        <select value={status} onChange={(event) => setStatus(event.target.value as Inquiry['status'])} className={inputCls}>
          <option value="new">جديد</option><option value="contacted">قيد المتابعة</option><option value="won">تم الاتفاق</option><option value="archived">مؤرشف</option>
        </select>
        <input value={notes} onChange={(event) => setNotes(event.target.value)} className={inputCls} placeholder="ملاحظة داخلية" />
        <button onClick={() => onUpdate(item, status, notes)} className="h-11 rounded-xl bg-orange-500 px-5 text-sm font-extrabold text-white hover:bg-orange-400">حفظ</button>
        <button onClick={() => onRemove(item.id)} className="h-11 rounded-xl border border-rose-400/30 px-4 text-sm text-rose-200 hover:bg-rose-500/15">حذف</button>
      </div>
    </article>
  )
}

export function ProjectsTab() {
  const [projects, setProjects] = useState<Project[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [nameEn, setNameEn] = useState('')
  const [slug, setSlug] = useState('')
  const [categoryAr, setCategoryAr] = useState('')
  const [categoryEn, setCategoryEn] = useState('')
  const [descriptionAr, setDescriptionAr] = useState('')
  const [descriptionEn, setDescriptionEn] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [liveUrl, setLiveUrl] = useState('')
  const [tech, setTech] = useState('')
  const [sortOrder, setSortOrder] = useState('0')
  const [status, setStatus] = useState<'draft' | 'published'>('published')
  const [message, setMessage] = useState('')

  const load = async () => {
    try {
      const data = await api<{ projects: Project[] }>('/api/admin/projects')
      setProjects(data.projects)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر تحميل المشاريع.')
    }
  }

  useEffect(() => { load() }, [])

  const reset = () => {
    setEditingId(null)
    setName('')
    setNameEn('')
    setSlug('')
    setCategoryAr('')
    setCategoryEn('')
    setDescriptionAr('')
    setDescriptionEn('')
    setImageUrl('')
    setLiveUrl('')
    setTech('')
    setSortOrder('0')
    setStatus('published')
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await api(editingId ? `/api/admin/projects/${editingId}` : '/api/admin/projects', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify({
          name,
          name_en: nameEn,
          slug,
          category_ar: categoryAr,
          category_en: categoryEn,
          description_ar: descriptionAr,
          description_en: descriptionEn,
          image_url: imageUrl,
          live_url: liveUrl,
          tech,
          sort_order: Number(sortOrder) || 0,
          status,
        }),
      })
      reset()
      await load()
      setMessage('تم حفظ المشروع ونشره بنجاح.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حفظ المشروع.')
    }
  }

  const edit = (p: Project) => {
    setEditingId(p.id)
    setName(p.name)
    setNameEn(p.name_en || '')
    setSlug(p.slug)
    setCategoryAr(p.category_ar || '')
    setCategoryEn(p.category_en || '')
    setDescriptionAr(p.description_ar || '')
    setDescriptionEn(p.description_en || '')
    setImageUrl(p.image_url || '')
    setLiveUrl(p.live_url || '')
    setTech(p.tech || '')
    setSortOrder(String(p.sort_order ?? 0))
    setStatus(p.status)
  }

  const togglePublish = async (p: Project) => {
    const next = p.status === 'published' ? 'draft' : 'published'
    await api(`/api/admin/projects/${p.id}`, { method: 'PATCH', body: JSON.stringify({ status: next }) })
    await load()
  }

  const remove = async (id: number) => {
    if (!window.confirm('هل تريد حذف هذا المشروع؟')) return
    await api(`/api/admin/projects/${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[440px_1fr]">
      <form onSubmit={save} className={`${cardCls} grid h-fit gap-3`}>
        <h2 className="mb-1 text-lg font-extrabold text-white">{editingId ? 'تعديل المشروع' : 'نشر مشروع جديد'}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} placeholder="اسم المشروع (عربي)" />
          <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} dir="ltr" className={inputCls} placeholder="Project name (EN)" />
        </div>
        <input value={slug} onChange={(e) => setSlug(e.target.value)} required dir="ltr" className={inputCls} placeholder="project-slug" />
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={categoryAr} onChange={(e) => setCategoryAr(e.target.value)} className={inputCls} placeholder="التصنيف (عربي)" />
          <input value={categoryEn} onChange={(e) => setCategoryEn(e.target.value)} dir="ltr" className={inputCls} placeholder="Category (EN)" />
        </div>
        <textarea value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} rows={3} className={textareaCls} placeholder="وصف المشروع بالعربية" />
        <textarea value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} dir="ltr" rows={2} className={textareaCls} placeholder="Project description (EN)" />
        <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} dir="ltr" className={inputCls} placeholder="رابط الصورة (مثال: /assets/img/project.png)" />
        <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} dir="ltr" className={inputCls} placeholder="رابط المشروع (https://... أو /ar/qoura/)" />
        <input value={tech} onChange={(e) => setTech(e.target.value)} dir="ltr" className={inputCls} placeholder="React, TypeScript, Cloudflare" />
        <div className="grid gap-3 sm:grid-cols-2">
          <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')} className={inputCls}>
            <option value="published">منشور</option>
            <option value="draft">مسودة</option>
          </select>
          <input value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} type="number" className={inputCls} placeholder="الترتيب (0)" />
        </div>
        <div className="flex gap-2 pt-1">
          <button className="h-11 flex-1 rounded-xl bg-orange-500 text-sm font-extrabold text-white transition hover:bg-orange-400">
            {editingId ? 'حفظ التعديلات' : 'نشر المشروع'}
          </button>
          {editingId && <button type="button" onClick={reset} className="h-11 rounded-xl border border-white/15 px-4 text-sm">إلغاء</button>}
        </div>
      </form>

      <div className="grid content-start gap-3">
        {message && <p className="rounded-xl border border-orange-400/25 bg-orange-500/10 px-4 py-2.5 text-sm text-orange-200">{message}</p>}
        {projects.map((p) => (
          <article key={p.id} className={cardCls}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-white">{p.name}</h3>
                <p className="mt-1 text-xs text-stone-400">{p.category_ar} · <span dir="ltr">{p.slug}</span></p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.status === 'published' ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-300' : 'border border-white/15 bg-white/5 text-stone-400'}`}>
                {p.status === 'published' ? 'منشور' : 'مسودة'}
              </span>
            </div>
            {p.description_ar && <p className="mt-3 text-sm leading-7 text-stone-300">{p.description_ar}</p>}
            {p.tech && <p className="mt-2 text-xs text-orange-300" dir="ltr">{p.tech}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => edit(p)} className="h-9 rounded-xl border border-white/15 px-3 text-sm font-bold hover:border-orange-400/50">تعديل</button>
              <button onClick={() => togglePublish(p)} className="h-9 rounded-xl border border-orange-400/35 bg-orange-500/10 px-3 text-sm font-bold text-orange-300 hover:bg-orange-500/20">
                {p.status === 'published' ? 'تحويل لمسودة' : 'نشر الآن'}
              </button>
              {p.live_url && (
                <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/15 px-3 text-sm text-stone-300 hover:text-white">
                  معاينة <ExternalLink size={14} />
                </a>
              )}
              <button onClick={() => remove(p.id)} className="h-9 rounded-xl border border-rose-400/30 px-3 text-sm text-rose-200 hover:bg-rose-500/15">حذف</button>
            </div>
          </article>
        ))}
        {!projects.length && <p className="rounded-2xl border border-white/10 p-6 text-center text-sm text-stone-500">لا توجد مشاريع مضافة في قاعدة البيانات بعد.</p>}
      </div>
    </div>
  )
}

export function PostsTab() {
  const [posts, setPosts] = useState<Post[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [contentAr, setContentAr] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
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

  const reset = () => {
    setEditingId(null)
    setTitle('')
    setSlug('')
    setExcerpt('')
    setContentAr('')
    setCoverUrl('')
    setStatus('draft')
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await api(editingId ? `/api/admin/posts/${editingId}` : '/api/admin/posts', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify({
          title_ar: title,
          slug,
          excerpt_ar: excerpt,
          content_ar: contentAr,
          cover_url: coverUrl,
          status,
        }),
      })
      reset()
      await load()
      setMessage('تم حفظ المقال.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حفظ المقال.')
    }
  }

  const edit = (post: Post) => {
    setEditingId(post.id)
    setTitle(post.title_ar)
    setSlug(post.slug)
    setExcerpt(post.excerpt_ar)
    setContentAr(post.content_ar || '')
    setCoverUrl(post.cover_url || '')
    setStatus(post.status)
  }

  const togglePublish = async (post: Post) => {
    const next = post.status === 'published' ? 'draft' : 'published'
    await api(`/api/admin/posts/${post.id}`, { method: 'PATCH', body: JSON.stringify({ status: next }) })
    await load()
  }

  const remove = async (id: number) => {
    if (!window.confirm('هل تريد حذف هذا المقال؟')) return
    await api(`/api/admin/posts/${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[440px_1fr]">
      <form onSubmit={save} className={`${cardCls} grid h-fit gap-3`}>
        <h2 className="mb-1 text-lg font-extrabold text-white">{editingId ? 'تعديل المقال' : 'إضافة مقال جديد'}</h2>
        <input value={title} onChange={(event) => setTitle(event.target.value)} required className={inputCls} placeholder="العنوان بالعربية" />
        <input value={slug} onChange={(event) => setSlug(event.target.value)} required dir="ltr" className={inputCls} placeholder="arabic-article-slug" />
        <textarea value={excerpt} onChange={(event) => setExcerpt(event.target.value)} rows={2} className={textareaCls} placeholder="ملخص المقال" />
        <textarea value={contentAr} onChange={(event) => setContentAr(event.target.value)} rows={7} className={textareaCls} placeholder="محتوى المقال الكامل (يمكنك فصل الفقرات بسطر فارغ واستخدام ## لعنوان فرعي)" />
        <input value={coverUrl} onChange={(event) => setCoverUrl(event.target.value)} dir="ltr" className={inputCls} placeholder="رابط صورة الغلاف (اختياري)" />
        <select value={status} onChange={(event) => setStatus(event.target.value as 'draft' | 'published')} className={inputCls}>
          <option value="draft">مسودة</option>
          <option value="published">منشور</option>
        </select>
        <div className="flex gap-2">
          <button className="h-11 flex-1 rounded-xl bg-orange-500 text-sm font-extrabold text-white hover:bg-orange-400">حفظ المقال</button>
          {editingId && <button type="button" onClick={reset} className="h-11 rounded-xl border border-white/15 px-4 text-sm">إلغاء</button>}
        </div>
      </form>
      <div className="grid content-start gap-3">
        {message && <p className="rounded-xl border border-orange-400/25 bg-orange-500/10 px-4 py-2.5 text-sm text-orange-200">{message}</p>}
        {posts.map((post) => (
          <article key={post.id} className={cardCls}>
            <div className="flex justify-between gap-4">
              <h2 className="font-extrabold text-white">{post.title_ar}</h2>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${post.status === 'published' ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-300' : 'border border-white/15 bg-white/5 text-stone-400'}`}>
                {post.status === 'published' ? 'منشور' : 'مسودة'}
              </span>
            </div>
            <p className="mt-2 text-xs text-stone-400" dir="ltr">Slug: {post.slug}</p>
            <p className="mt-1 text-xs font-bold text-orange-300">{post.views ?? 0} مشاهدة</p>
            {post.excerpt_ar && <p className="mt-3 text-sm leading-7 text-stone-300">{post.excerpt_ar}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => edit(post)} className="h-9 rounded-xl border border-white/15 px-3 text-sm font-bold hover:border-orange-400/50">تعديل</button>
              <button onClick={() => togglePublish(post)} className="h-9 rounded-xl border border-orange-400/35 bg-orange-500/10 px-3 text-sm font-bold text-orange-300 hover:bg-orange-500/20">
                {post.status === 'published' ? 'تحويل لمسودة' : 'نشر الآن'}
              </button>
              {post.status === 'published' && (
                <a href={`/ar/blog/${post.slug}/`} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/15 px-3 text-sm text-stone-300 hover:text-white">
                  عرض <ExternalLink size={14} />
                </a>
              )}
              <button onClick={() => remove(post.id)} className="h-9 rounded-xl border border-rose-400/30 px-3 text-sm text-rose-200 hover:bg-rose-500/15">حذف</button>
            </div>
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
    <form onSubmit={save} className={`${cardCls} grid max-w-3xl gap-4 md:grid-cols-2`}>
      <label className="grid gap-2 text-sm text-stone-200">رقم واتساب (دولي)<input dir="ltr" value={settings.whatsapp || ''} onChange={(event) => set('whatsapp', event.target.value)} className={inputCls} /></label>
      <label className="grid gap-2 text-sm text-stone-200">رقم الهاتف للعرض<input dir="ltr" value={settings.phone_display || ''} onChange={(event) => set('phone_display', event.target.value)} className={inputCls} /></label>
      <label className="grid gap-2 text-sm text-stone-200">البريد الإلكتروني<input dir="ltr" type="email" value={settings.email || ''} onChange={(event) => set('email', event.target.value)} className={inputCls} /></label>
      <label className="grid gap-2 text-sm text-stone-200">عرض أسعار البداية<select value={settings.show_starting_prices || 'false'} onChange={(event) => set('show_starting_prices', event.target.value)} className={inputCls}><option value="false">مخفي</option><option value="true">ظاهر</option></select></label>
      <label className="grid gap-2 text-sm text-stone-200 md:col-span-2">الموقع (عربي)<input value={settings.location_ar || ''} onChange={(event) => set('location_ar', event.target.value)} className={inputCls} /></label>
      <label className="grid gap-2 text-sm text-stone-200 md:col-span-2">شريط إعلان أعلى الموقع<input value={settings.announcement_ar || ''} onChange={(event) => set('announcement_ar', event.target.value)} className={inputCls} /></label>
      {message && <p className="text-sm text-orange-200 md:col-span-2">{message}</p>}
      <button className="h-11 rounded-xl bg-orange-500 text-sm font-extrabold text-white hover:bg-orange-400 md:col-span-2">حفظ الإعدادات</button>
    </form>
  )
}

type Upload = { id: number; filename: string; mime: string; size: number; created_at: string; url: string }

async function compressImage(file: File): Promise<{ data: string; mime: string; filename: string }> {
  const toBase64 = (bytes: Uint8Array) => {
    let binary = ''
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    }
    return btoa(binary)
  }

  if (file.type === 'image/gif') {
    return { data: toBase64(new Uint8Array(await file.arrayBuffer())), mime: 'image/gif', filename: file.name }
  }

  const bitmap = await createImageBitmap(file)
  const max = 1600
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
  if (!blob) throw new Error('compression failed')
  return {
    data: toBase64(new Uint8Array(await blob.arrayBuffer())),
    mime: 'image/jpeg',
    filename: `${file.name.replace(/\.[^.]+$/, '')}.jpg`,
  }
}

export function MediaTab() {
  const [uploads, setUploads] = useState<Upload[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState('')

  const load = async () => {
    const data = await api<{ uploads: Upload[] }>('/api/admin/uploads')
    setUploads(data.uploads)
  }

  useEffect(() => {
    load().catch(() => setMessage('تعذر تحميل مكتبة الصور.'))
  }, [])

  const onFiles = async (files: FileList | null) => {
    if (!files || !files.length) return
    setBusy(true)
    setMessage('')
    let done = 0
    for (const file of Array.from(files)) {
      try {
        const compressed = await compressImage(file)
        await api('/api/admin/uploads', {
          method: 'POST',
          body: JSON.stringify(compressed),
        })
        done += 1
      } catch (error) {
        setMessage(`تعذر رفع ${file.name}: ${(error as Error).message}`)
      }
    }
    setBusy(false)
    if (done) setMessage(`تم رفع ${done} صورة.`)
    await load().catch(() => undefined)
  }

  const copy = async (url: string) => {
    const absolute = `${window.location.origin}${url}`
    try {
      await navigator.clipboard.writeText(absolute)
      setCopied(absolute)
    } catch {
      setCopied(absolute)
    }
  }

  const remove = async (id: number) => {
    await api(`/api/admin/uploads/${id}`, { method: 'DELETE' })
    await load().catch(() => undefined)
  }

  return (
    <div className="grid gap-6">
      <div className="glass-panel rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white">مكتبة الصور</h2>
        <p className="mt-2 text-sm leading-7 text-stone-300">
          ارفع صورة من جهازك، وتتحول لرابط ثابت ينفع تحطه في مقال أو صفحة. الصور تُصغَّر تلقائيًا لأقصى عرض 1600 بكسل قبل الرفع.
        </p>
        <label className="koura-primary mt-5 inline-flex cursor-pointer items-center gap-2">
          {busy ? 'بيتم الرفع…' : 'اختر صورًا من الجهاز'}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={busy}
            onChange={(event) => onFiles(event.target.files)}
          />
        </label>
        {message && <p className="mt-4 text-sm font-bold text-orange-300">{message}</p>}
        {copied && <p className="mt-2 break-all text-xs text-stone-400">تم النسخ: {copied}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {uploads.map((item) => (
          <div key={item.id} className="glass-panel overflow-hidden rounded-2xl">
            <img src={item.url} alt={item.filename} className="h-40 w-full object-cover" loading="lazy" />
            <div className="grid gap-2 p-4">
              <p className="truncate text-sm font-bold text-white">{item.filename}</p>
              <p className="text-xs text-stone-400">{Math.round(item.size / 1024)} كيلوبايت</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => copy(item.url)} className="koura-secondary flex-1 text-xs">
                  نسخ الرابط
                </button>
                <button type="button" onClick={() => remove(item.id)} className="rounded-full border border-rose-400/40 px-3 text-xs text-rose-300">
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {!uploads.length && !busy && <p className="text-sm text-stone-400">لا توجد صور بعد.</p>}
    </div>
  )
}

type Ad = { id: number; title: string; image_url: string; target_url: string; active: number; created_at: string }

export function AdsTab() {
  const [ads, setAds] = useState<Ad[]>([])
  const [uploads, setUploads] = useState<Upload[]>([])
  const [title, setTitle] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [targetUrl, setTargetUrl] = useState('')
  const [active, setActive] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const load = async () => {
    const [adData, mediaData] = await Promise.all([
      api<{ ads: Ad[] }>('/api/admin/ads'),
      api<{ uploads: Upload[] }>('/api/admin/uploads'),
    ])
    setAds(adData.ads)
    setUploads(mediaData.uploads)
  }

  useEffect(() => {
    load().catch(() => setMessage('تعذر تحميل الإعلانات.'))
  }, [])

  const onFiles = async (files: FileList | null) => {
    if (!files || !files.length) return
    setBusy(true)
    try {
      const compressed = await compressImage(files[0])
      const created = await api<{ url: string }>('/api/admin/uploads', {
        method: 'POST',
        body: JSON.stringify(compressed),
      })
      setImageUrl(created.url)
      await load()
    } catch (error) {
      setMessage(`تعذر رفع الصورة: ${(error as Error).message}`)
    }
    setBusy(false)
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    try {
      await api('/api/admin/ads', {
        method: 'POST',
        body: JSON.stringify({ title, image_url: imageUrl, target_url: targetUrl, active }),
      })
      setTitle('')
      setImageUrl('')
      setTargetUrl('')
      setActive(true)
      await load()
      setMessage('تم حفظ الإعلان.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حفظ الإعلان.')
    }
  }

  const toggle = async (ad: Ad) => {
    await api(`/api/admin/ads/${ad.id}`, { method: 'PATCH', body: JSON.stringify({ active: !ad.active }) })
    await load().catch(() => undefined)
  }

  const remove = async (id: number) => {
    await api(`/api/admin/ads/${id}`, { method: 'DELETE' })
    await load().catch(() => undefined)
  }

  return (
    <div className="grid gap-6">
      <form onSubmit={save} className="glass-panel grid gap-4 rounded-2xl p-6">
        <div>
          <h2 className="text-lg font-bold text-white">الإعلانات</h2>
          <p className="mt-2 text-sm leading-7 text-stone-300">
            الإعلان النشط يظهر داخل صفحات المقالات فقط، مش في الرئيسية ولا صفحات الخدمات ولا المدونة. ارفع صورة أو اختر واحدة من مكتبة الصور، وحط رابط الوجهة.
          </p>
        </div>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>اسم الإعلان (اختياري)</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} className={inputCls} placeholder="مثال: عرض Qoura" />
        </label>

        <div className="grid gap-2 text-sm text-stone-200">
          <span>صورة الإعلان</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="koura-secondary cursor-pointer text-xs">
              {busy ? 'بيتم الرفع…' : 'ارفع صورة من الجهاز'}
              <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(event) => onFiles(event.target.files)} />
            </label>
            <select value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} className={inputCls} style={{ maxWidth: 320 }}>
              <option value="">اختر من مكتبة الصور</option>
              {uploads.map((item) => (
                <option key={item.id} value={item.url}>
                  {item.filename}
                </option>
              ))}
            </select>
          </div>
          {imageUrl && <img src={imageUrl} alt="معاينة الإعلان" className="mt-2 max-h-40 w-auto rounded-xl border border-white/10" />}
        </div>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>رابط الوجهة</span>
          <input value={targetUrl} onChange={(event) => setTargetUrl(event.target.value)} dir="ltr" className={inputCls} placeholder="https://example.com" />
        </label>

        <label className="flex items-center gap-3 text-sm text-stone-200">
          <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
          <span>نشط الآن</span>
        </label>

        <button type="submit" className="koura-primary justify-self-start">حفظ الإعلان</button>
        {message && <p className="text-sm font-bold text-orange-300">{message}</p>}
      </form>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {ads.map((ad) => (
          <div key={ad.id} className="glass-panel overflow-hidden rounded-2xl">
            <img src={ad.image_url} alt={ad.title || 'إعلان'} className="h-40 w-full object-cover" loading="lazy" />
            <div className="grid gap-2 p-4">
              <p className="truncate text-sm font-bold text-white">{ad.title || 'بدون اسم'}</p>
              <p className="truncate text-xs text-stone-400" dir="ltr">{ad.target_url}</p>
              <p className={`text-xs font-bold ${ad.active ? 'text-emerald-300' : 'text-stone-500'}`}>
                {ad.active ? 'نشط' : 'متوقف'}
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => toggle(ad)} className="koura-secondary flex-1 text-xs">
                  {ad.active ? 'إيقاف' : 'تنشيط'}
                </button>
                <button type="button" onClick={() => remove(ad.id)} className="rounded-full border border-rose-400/40 px-3 text-xs text-rose-300">
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {!ads.length && <p className="text-sm text-stone-400">لا توجد إعلانات بعد.</p>}
    </div>
  )
}

type SitePage = {
  id: number
  slug: string
  title_ar: string
  description_ar: string
  content_ar: string
  status: 'draft' | 'published'
  show_in_nav: number
  sort_order: number
  updated_at?: string
}

export function PagesTab() {
  const [pages, setPages] = useState<SitePage[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [content, setContent] = useState('')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [showInNav, setShowInNav] = useState(false)
  const [sortOrder, setSortOrder] = useState('0')
  const [message, setMessage] = useState('')

  const load = async () => {
    const data = await api<{ pages: SitePage[] }>('/api/admin/pages')
    setPages(data.pages)
  }

  useEffect(() => {
    load().catch(() => setMessage('تعذر تحميل الصفحات.'))
  }, [])

  const reset = () => {
    setEditingId(null)
    setTitle('')
    setSlug('')
    setDescription('')
    setContent('')
    setStatus('draft')
    setShowInNav(false)
    setSortOrder('0')
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    try {
      await api(editingId ? `/api/admin/pages/${editingId}` : '/api/admin/pages', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify({
          title_ar: title,
          slug,
          description_ar: description,
          content_ar: content,
          status,
          show_in_nav: showInNav,
          sort_order: Number(sortOrder) || 0,
        }),
      })
      reset()
      await load()
      setMessage('تم حفظ الصفحة.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حفظ الصفحة.')
    }
  }

  const edit = (page: SitePage) => {
    setEditingId(page.id)
    setTitle(page.title_ar)
    setSlug(page.slug)
    setDescription(page.description_ar || '')
    setContent(page.content_ar || '')
    setStatus(page.status)
    setShowInNav(Boolean(page.show_in_nav))
    setSortOrder(String(page.sort_order ?? 0))
  }

  const toggle = async (page: SitePage) => {
    const next = page.status === 'published' ? 'draft' : 'published'
    await api(`/api/admin/pages/${page.id}`, { method: 'PATCH', body: JSON.stringify({ status: next }) })
    await load().catch(() => undefined)
  }

  const remove = async (id: number) => {
    await api(`/api/admin/pages/${id}`, { method: 'DELETE' })
    await load().catch(() => undefined)
  }

  return (
    <div className="grid gap-6">
      <form onSubmit={save} className="glass-panel grid gap-4 rounded-2xl p-6">
        <div>
          <h2 className="text-lg font-bold text-white">الصفحات</h2>
          <p className="mt-2 text-sm leading-7 text-stone-300">
            أضف صفحة جديدة للموقع، زي صفحة أسعار أو صفحة خدمة. لو فعلت "تظهر في القائمة"، هيظهر لينكها في قائمة الموقع الرئيسية.
          </p>
        </div>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>عنوان الصفحة</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} className={inputCls} placeholder="مثال: الأسعار" required />
        </label>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>رابط الصفحة (بالإنجليزية)</span>
          <input value={slug} onChange={(event) => setSlug(event.target.value)} dir="ltr" className={inputCls} placeholder="pricing" />
        </label>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>وصف قصير (يظهر تحت العنوان وفي نتائج البحث)</span>
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={2} className={textareaCls} placeholder="سطر واحد يشرح الصفحة" />
        </label>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>محتوى الصفحة</span>
          <textarea value={content} onChange={(event) => setContent(event.target.value)} rows={10} className={textareaCls} placeholder="اكتب المحتوى هنا. سطر فارغ بين الفقرات، و## قبل العنوان الفرعي" />
        </label>

        <div className="flex flex-wrap items-center gap-6 text-sm text-stone-200">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={showInNav} onChange={(event) => setShowInNav(event.target.checked)} />
            <span>تظهر في القائمة الرئيسية</span>
          </label>
          <label className="flex items-center gap-2">
            <span>الترتيب</span>
            <input value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className={`${inputCls} w-24`} dir="ltr" />
          </label>
        </div>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>الحالة</span>
          <select value={status} onChange={(event) => setStatus(event.target.value as 'draft' | 'published')} className={inputCls}>
            <option value="draft">مسودة</option>
            <option value="published">منشورة</option>
          </select>
        </label>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="koura-primary">{editingId ? 'حفظ التعديل' : 'إضافة الصفحة'}</button>
          {editingId && (
            <button type="button" onClick={reset} className="koura-secondary">
              إلغاء
            </button>
          )}
        </div>
        {message && <p className="text-sm font-bold text-orange-300">{message}</p>}
      </form>

      <div className="grid gap-4">
        {pages.map((page) => (
          <div key={page.id} className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <p className="text-sm font-bold text-white">{page.title_ar}</p>
              <p className="text-xs text-stone-400" dir="ltr">/ar/{page.slug}/</p>
              <p className="mt-1 text-xs text-stone-500">
                {page.status === 'published' ? 'منشورة' : 'مسودة'}
                {page.show_in_nav ? ' · في القائمة' : ''}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => edit(page)} className="koura-secondary text-xs">تعديل</button>
              <button type="button" onClick={() => toggle(page)} className="koura-secondary text-xs">
                {page.status === 'published' ? 'إلغاء النشر' : 'نشر'}
              </button>
              <button type="button" onClick={() => remove(page.id)} className="rounded-full border border-rose-400/40 px-3 text-xs text-rose-300">
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>
      {!pages.length && <p className="text-sm text-stone-400">لا توجد صفحات مضافة بعد.</p>}
    </div>
  )
}

type SeoRow = { path: string; title: string; description: string; updated_at?: string }

export function SeoTab() {
  const [rows, setRows] = useState<SeoRow[]>([])
  const [paths, setPaths] = useState<string[]>([])
  const [target, setTarget] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')

  const load = async () => {
    const [seo, posts, pages] = await Promise.all([
      api<{ seo: SeoRow[] }>('/api/admin/seo'),
      api<{ posts: Post[] }>('/api/admin/posts'),
      api<{ pages: SitePage[] }>('/api/admin/pages'),
    ])
    setRows(seo.seo)
    setPaths([
      '/ar/',
      '/ar/services/',
      '/ar/work/',
      '/ar/about/',
      '/ar/contact/',
      '/ar/blog/',
      ...posts.posts.map((post) => `/ar/blog/${post.slug}/`),
      ...pages.pages.map((page) => `/ar/${page.slug}/`),
    ])
  }

  useEffect(() => {
    load().catch(() => setMessage('تعذر تحميل إعدادات SEO.'))
  }, [])

  const pick = (row: SeoRow) => {
    setTarget(row.path)
    setTitle(row.title)
    setDescription(row.description)
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    try {
      await api('/api/admin/seo', {
        method: 'PUT',
        body: JSON.stringify({ path: target, title, description }),
      })
      await load()
      setMessage('تم حفظ إعدادات SEO، وهيتحدث الموقع بعد دقيقة تقريبًا.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر الحفظ.')
    }
  }

  return (
    <div className="grid gap-6">
      <form onSubmit={save} className="glass-panel grid gap-4 rounded-2xl p-6">
        <div>
          <h2 className="text-lg font-bold text-white">SEO</h2>
          <p className="mt-2 text-sm leading-7 text-stone-300">
            عدّل عنوان الصفحة في جوجل ووصفها من هنا. لو سبت الحقل فاضي، الموقع بيستخدم العنوان الأصلي. أي تعديل بيعيد بناء الموقع تلقائيًا.
          </p>
        </div>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>الصفحة</span>
          <input
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            list="seo-paths"
            dir="ltr"
            className={inputCls}
            placeholder="/ar/pricing/"
            required
          />
          <datalist id="seo-paths">
            {paths.map((path) => (
              <option key={path} value={path} />
            ))}
          </datalist>
        </label>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>عنوان الصفحة (title)</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} className={inputCls} placeholder="مثال: أسعار تصميم المواقع في مصر | KOURA" />
        </label>

        <label className="grid gap-2 text-sm text-stone-200">
          <span>الوصف (description)</span>
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className={textareaCls} placeholder="سطرين يشرحوا الصفحة ويخلوا حد يدوس عليها" />
        </label>

        <button type="submit" className="koura-primary justify-self-start">حفظ SEO</button>
        {message && <p className="text-sm font-bold text-orange-300">{message}</p>}
      </form>

      <div className="grid gap-3">
        {rows.map((row) => (
          <button
            key={row.path}
            type="button"
            onClick={() => pick(row)}
            className="glass-panel rounded-2xl p-4 text-start"
          >
            <p className="text-sm font-bold text-white" dir="ltr">{row.path}</p>
            <p className="mt-1 text-xs text-stone-300">{row.title || 'بدون عنوان مخصص'}</p>
            <p className="mt-1 line-clamp-2 text-xs text-stone-500">{row.description || 'بدون وصف مخصص'}</p>
          </button>
        ))}
      </div>
      {!rows.length && <p className="text-sm text-stone-400">مفيش صفحات معدّلة يدويًا لحد الآن.</p>}
    </div>
  )
}

type AdminUser = { id: number; email: string; name: string; role: string; permissions?: string[]; created_at?: string }

const PERMISSION_TABS: Array<[string, string]> = [
  ['overview', 'نظرة عامة'],
  ['inquiries', 'طلبات العملاء'],
  ['projects', 'المشاريع'],
  ['posts', 'مقالات المدونة'],
  ['media', 'الصور'],
  ['ads', 'الإعلانات'],
  ['pages', 'الصفحات'],
  ['seo', 'SEO'],
  ['settings', 'إعدادات الموقع'],
]

export function AccountsTab() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [newPermissions, setNewPermissions] = useState<string[]>(['overview', 'posts'])
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [message, setMessage] = useState('')

  const load = async () => {
    const data = await api<{ users: AdminUser[] }>('/api/admin/users')
    setUsers(data.users)
  }

  useEffect(() => {
    load().catch(() => setMessage('تعذر تحميل الحسابات.'))
  }, [])

  const addUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    try {
      await api('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({ email, name, password, permissions: newPermissions }),
      })
      setEmail('')
      setName('')
      setPassword('')
      await load()
      setMessage('تمت إضافة الحساب.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر إضافة الحساب.')
    }
  }

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    try {
      await api('/api/admin/password', {
        method: 'POST',
        body: JSON.stringify({ current, next }),
      })
      setCurrent('')
      setNext('')
      setMessage('تم تغيير كلمة المرور.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر تغيير كلمة المرور.')
    }
  }

  const savePermissions = async (id: number, permissions: string[]) => {
    try {
      await api(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify({ permissions }) })
      await load()
      setMessage('تم تحديث الصلاحيات.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر تحديث الصلاحيات.')
    }
  }

  const removeUser = async (id: number) => {
    try {
      await api(`/api/admin/users/${id}`, { method: 'DELETE' })
      await load()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حذف الحساب.')
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={changePassword} className="glass-panel grid gap-4 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white">كلمة المرور</h2>
        <label className="grid gap-2 text-sm text-stone-200">
          <span>كلمة المرور الحالية</span>
          <input type="password" value={current} onChange={(event) => setCurrent(event.target.value)} className={inputCls} required />
        </label>
        <label className="grid gap-2 text-sm text-stone-200">
          <span>كلمة المرور الجديدة</span>
          <input type="password" value={next} onChange={(event) => setNext(event.target.value)} className={inputCls} required minLength={8} />
        </label>
        <button type="submit" className="koura-primary justify-self-start">تغيير كلمة المرور</button>
        <p className="text-xs leading-6 text-stone-400">
          غيّر كلمة المرور من هنا وأنت مسجّل الدخول. إرسال روابط الاستعادة بالبريد مش مفعّل حاليًا، فلو نسيت كلمة المرور وأنت خارج الحساب، تواصل مع فريق KOURA على واتساب +201145237482.
        </p>
      </form>

      <form onSubmit={addUser} className="glass-panel grid gap-4 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white">إضافة أدمن</h2>
        <label className="grid gap-2 text-sm text-stone-200">
          <span>الاسم</span>
          <input value={name} onChange={(event) => setName(event.target.value)} className={inputCls} />
        </label>
        <label className="grid gap-2 text-sm text-stone-200">
          <span>البريد الإلكتروني</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} dir="ltr" className={inputCls} required />
        </label>
        <label className="grid gap-2 text-sm text-stone-200">
          <span>كلمة المرور</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputCls} required minLength={8} />
        </label>
        <div className="grid gap-2 text-sm text-stone-200">
          <span>الأقسام المسموحة</span>
          <div className="grid grid-cols-2 gap-2">
            {PERMISSION_TABS.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-xs text-stone-300">
                <input
                  type="checkbox"
                  checked={newPermissions.includes(key)}
                  onChange={(event) =>
                    setNewPermissions((current) =>
                      event.target.checked ? [...current, key] : current.filter((item) => item !== key),
                    )
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-stone-500">حسابات الأدمن مايقدروش يوصلوا لقسم الحسابات أو يعدّلوا صلاحياتهم.</p>
        </div>

        <button type="submit" className="koura-primary justify-self-start">إضافة الحساب</button>
      </form>

      {message && <p className="text-sm font-bold text-orange-300 lg:col-span-2">{message}</p>}

      <div className="glass-panel grid gap-3 rounded-2xl p-6 lg:col-span-2">
        <h2 className="text-lg font-bold text-white">الحسابات</h2>
        {users.map((user) => (
          <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3 last:border-0">
            <div>
              <p className="text-sm font-bold text-white">{user.name || user.email}</p>
              <p className="text-xs text-stone-400" dir="ltr">{user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-stone-500">{user.role === 'owner' ? 'مالك' : 'أدمن'}</span>
              {user.role !== 'owner' && (
                <button type="button" onClick={() => removeUser(user.id)} className="rounded-full border border-rose-400/40 px-3 text-xs text-rose-300">
                  حذف
                </button>
              )}
            </div>
            {user.role !== 'owner' && (
              <div className="mt-2 flex flex-wrap gap-2">
                {PERMISSION_TABS.map(([key, label]) => {
                  const on = (user.permissions || []).includes(key)
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        savePermissions(
                          user.id,
                          on ? (user.permissions || []).filter((item) => item !== key) : [...(user.permissions || []), key],
                        )
                      }
                      className={`rounded-full border px-3 py-1 text-xs ${
                        on ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300' : 'border-white/15 text-stone-400'
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
