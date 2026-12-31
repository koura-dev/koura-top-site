import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="grid min-h-[70vh] place-items-center bg-koura-ink px-5 text-center text-white">
      <div>
        <p className="text-sm font-bold text-koura-orange">404 · KOURA</p>
        <h1 className="mt-5 text-5xl font-extrabold">الصفحة غير موجودة</h1>
        <p className="mt-5 text-white/65">الرابط قديم أو غير مكتوب بشكل صحيح.</p>
        <Link to="/ar/" className="mt-8 inline-flex h-12 items-center bg-koura-orange px-6 font-extrabold text-koura-ink">العودة للرئيسية</Link>
      </div>
    </main>
  )
}
