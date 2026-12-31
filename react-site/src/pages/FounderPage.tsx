import { useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Seo } from '../components/Seo'
import { Tilt3DCard } from '../components/Tilt3DCard'

const SITE = 'https://koura.top'

const roles = [
  ['01', 'المدير التنفيذي في KOURA', 'KOURA شركة برمجيات في مصر، تصمّم وتبني المواقع والتطبيقات والأنظمة باللغة العربية.'],
  ['02', 'مبرمج', 'مطوّر React Native، يبني تطبيقات الموبايل، منها تطبيقات تعمل من غير إنترنت بـ Expo.'],
  ['03', 'طالب ثانوي عام', 'طالب في المرحلة الثانوية العامة.'],
  ['04', 'من محافظة الشرقية، مصر', '17 سنة.'],
]

const apps = [
  ['01', 'Qoura', 'إدارة الجيم، ويعمل من غير إنترنت.'],
  ['02', 'طمن', 'مواقيت الصلاة والأذان والقبلة والأذكار والقرآن.'],
  ['03', 'Deutsch 5', 'تعلّم الألماني للناطقين بالعربية.'],
  ['04', 'Sportak', 'سوق يربط المدرّب بالمتدرب، تحت التنفيذ.'],
]

export function FounderPage() {
  const location = useLocation()
  const isEnglish = location.pathname.startsWith('/en/')
  const prefix = isEnglish ? '/en' : '/ar'
  const Arrow = isEnglish ? ArrowRight : ArrowLeft

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'محمد إبراهيم قوره',
    alternateName: 'Mohamed Koura',
    jobTitle: 'المدير التنفيذي',
    worksFor: { '@id': `${SITE}/#organization` },
    url: `${SITE}${location.pathname}`,
    sameAs: ['https://www.linkedin.com/in/mohmed-koura-56662b423', 'https://github.com/koura-dev'],
  }

  return (
    <>
      <Seo
        title="محمد قوره، المدير التنفيذي في KOURA | برمجيات في مصر"
        description="تعرف على محمد قوره، المدير التنفيذي في KOURA، شركة البرمجيات المصرية التي تبني المواقع والتطبيقات والأنظمة المخصصة."
        path={location.pathname}
        keywords="محمد قوره, المدير التنفيذي KOURA, شركة برمجيات مصر"
        jsonLd={jsonLd}
      />

      <PageHero
        eyebrow="KOURA / المدير التنفيذي"
        title="محمد إبراهيم قوره"
        intro="محمد قوره هو المدير التنفيذي في KOURA، شركة برمجيات مصرية تبني المواقع والتطبيقات والأنظمة المخصصة باللغة العربية."
      />

      <section className="py-16 md:py-24">
        <div className="container-koura">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-orange-400">01 — الدور</p>
          <h2 className="display-font gradient-text text-balance text-3xl font-extrabold leading-relaxed md:text-5xl">
            مدير تنفيذي، مبرمج، وطالب.
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {roles.map(([n, title, body]) => (
              <Tilt3DCard key={n} className="glass-panel h-full rounded-3xl p-7">
                <span className="text-xs font-black tracking-[0.3em] text-orange-400">{n}</span>
                <h3 className="mt-3 mb-3 text-xl font-bold text-white">{title}</h3>
                <p className="leading-8 text-stone-300">{body}</p>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 py-16 md:py-24">
        <div className="container-koura">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-orange-400">02 — التطبيقات</p>
          <h2 className="display-font gradient-text text-balance text-3xl font-extrabold leading-relaxed md:text-5xl">
            تطبيقات بناها.
          </h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {apps.map(([n, name, body]) => (
              <li key={n} className="glass-panel flex items-start gap-4 rounded-2xl p-6">
                <span className="text-xs font-black tracking-[0.3em] text-orange-400">{n}</span>
                <div>
                  <h3 className="text-lg font-bold text-white">{name}</h3>
                  <p className="mt-2 leading-8 text-stone-300">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-white/10 py-16 md:py-24">
        <div className="container-koura glass-panel rounded-3xl p-8 md:p-14">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-orange-400">03 — تواصل</p>
          <h2 className="display-font gradient-text text-balance text-3xl font-extrabold leading-relaxed md:text-5xl">
            حساباتي.
          </h2>
          <div className="mt-8 flex flex-wrap gap-4">
            <a className="koura-primary inline-flex items-center gap-2" href="https://www.linkedin.com/in/mohmed-koura-56662b423" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" aria-hidden="true" />
              لينكدإن
            </a>
            <a className="koura-secondary inline-flex items-center gap-2" href="https://github.com/koura-dev" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" aria-hidden="true" />
              GitHub
            </a>
            <Link className="koura-secondary inline-flex items-center gap-2" to={`${prefix}/`}>
              رجوع إلى KOURA
              <Arrow className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
