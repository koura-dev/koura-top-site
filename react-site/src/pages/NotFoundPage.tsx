import { Link } from 'react-router-dom'
import { Tilt3DCard } from '../components/Tilt3DCard'
import { ThreeLogoStage } from '../components/ThreeLogoStage'

export function NotFoundPage() {
  return (
    <main className="container-koura grid min-h-[80vh] items-center gap-10 py-16 text-white lg:grid-cols-[1fr_1fr]">
      <Tilt3DCard className="glass-panel rounded-3xl p-10 text-center md:p-14">
        <div className="tilt-3d-inner">
          <p className="gradient-text-orange text-sm font-black tracking-[0.18em]">404 · KOURA</p>
          <h1 className="display-font gradient-text mt-4 text-4xl font-extrabold md:text-5xl">الصفحة غير موجودة</h1>
          <p className="mt-5 leading-8 text-stone-300">الرابط قديم أو غير مكتوب بشكل صحيح.</p>
          <Link to="/ar/" className="koura-primary mt-8">العودة للرئيسية</Link>
        </div>
      </Tilt3DCard>
      <ThreeLogoStage compact />
    </main>
  )
}
