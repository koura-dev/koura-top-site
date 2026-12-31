import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { Send } from 'lucide-react'

export function InquiryForm() {
  const location = useLocation()
  const isEnglish = location.pathname.startsWith('/en')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [projectType, setProjectType] = useState('موقع إلكتروني')
  const [details, setDetails] = useState('')
  const [message, setMessage] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (name.trim().length < 2) {
      setMessage(isEnglish ? 'Please enter your name.' : 'اكتب اسمك من فضلك.')
      return
    }
    if (phone.replace(/\D/g, '').length < 9) {
      setMessage(isEnglish ? 'Please enter a valid WhatsApp number.' : 'اكتب رقم واتساب صحيحًا.')
      return
    }
    const payload = {
      name,
      whatsapp: phone,
      project_type: projectType,
      project_size: 'متوسط',
      languages: 'العربية فقط',
      details,
      locale: 'ar',
      page_url: window.location.pathname,
      website: '',
    }
    fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined)

    const text = isEnglish
      ? `Hello KOURA, I would like to start a project.\nProject type: ${projectType}\nName: ${name}\nWhatsApp: ${phone}\nDetails: ${details}`
      : `مرحبًا KOURA، أرغب في بدء مشروع.\nنوع المشروع: ${projectType}\nالاسم: ${name}\nواتساب: ${phone}\nالتفاصيل: ${details}`
    window.open(`https://wa.me/201145237482?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-sm border border-white/10 bg-[#0e1524] p-5 text-white md:p-7" noValidate>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold">
          {isEnglish ? 'Name' : 'الاسم'}
          <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="h-12 border border-white/15 bg-[#0a1020] px-3" />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          {isEnglish ? 'WhatsApp number' : 'رقم واتساب'}
          <input value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" className="h-12 border border-white/15 bg-[#0a1020] px-3" />
        </label>
      </div>
      <label className="grid gap-2 text-sm font-bold">
        {isEnglish ? 'Project type' : 'نوع المشروع'}
        <select value={projectType} onChange={(event) => setProjectType(event.target.value)} className="h-12 border border-white/15 bg-[#0a1020] px-3">
          {(isEnglish
            ? ['Website', 'Online store', 'Mobile app', 'Custom system', 'UI/UX design', 'Maintenance & support']
            : ['موقع إلكتروني', 'متجر إلكتروني', 'تطبيق موبايل', 'نظام مخصص', 'تصميم واجهات', 'صيانة ودعم']
          ).map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-bold">
        {isEnglish ? 'Project details' : 'تفاصيل المشروع'}
        <textarea value={details} onChange={(event) => setDetails(event.target.value)} rows={4} className="border border-white/15 bg-[#0a1020] p-3" />
      </label>
      {message && <p role="alert" className="text-sm text-[#ff9080]">{message}</p>}
      <button type="submit" className="flex h-12 items-center justify-center gap-2 bg-koura-orange font-extrabold text-koura-ink">
        {isEnglish ? 'Send project' : 'أرسل المشروع'}
        <Send size={18} />
      </button>
    </form>
  )
}
