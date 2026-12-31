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
      locale: isEnglish ? 'en' : 'ar',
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
    <form onSubmit={submit} className="glass-panel grid gap-4 rounded-3xl p-6 text-white md:p-8" noValidate>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold text-stone-200">
          {isEnglish ? 'Name' : 'الاسم'}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            className="h-12 rounded-xl border border-white/15 bg-[#100c0a]/80 px-4 text-white outline-none transition focus:border-orange-400"
          />
        </label>
        <label className="grid gap-2 text-sm font-bold text-stone-200">
          {isEnglish ? 'WhatsApp number' : 'رقم واتساب'}
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            autoComplete="tel"
            inputMode="tel"
            className="h-12 rounded-xl border border-white/15 bg-[#100c0a]/80 px-4 text-white outline-none transition focus:border-orange-400"
          />
        </label>
      </div>
      <label className="grid gap-2 text-sm font-bold text-stone-200">
        {isEnglish ? 'Project type' : 'نوع المشروع'}
        <select
          value={projectType}
          onChange={(event) => setProjectType(event.target.value)}
          className="h-12 rounded-xl border border-white/15 bg-[#100c0a]/80 px-4 text-white outline-none transition focus:border-orange-400"
        >
          {(isEnglish
            ? ['Website', 'Online store', 'Mobile app', 'Custom system', 'UI/UX design', 'Maintenance & support']
            : ['موقع إلكتروني', 'متجر إلكتروني', 'تطبيق موبايل', 'نظام مخصص', 'تصميم واجهات', 'صيانة ودعم']
          ).map((item) => (
            <option key={item} className="bg-[#17110e]">{item}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-bold text-stone-200">
        {isEnglish ? 'Project details' : 'تفاصيل المشروع'}
        <textarea
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          rows={4}
          className="rounded-xl border border-white/15 bg-[#100c0a]/80 p-4 text-white outline-none transition focus:border-orange-400"
        />
      </label>
      {message && <p role="alert" className="text-sm font-bold text-rose-400">{message}</p>}
      <button type="submit" className="koura-primary w-full">
        {isEnglish ? 'Send project' : 'أرسل المشروع'}
        <Send size={18} />
      </button>
    </form>
  )
}
