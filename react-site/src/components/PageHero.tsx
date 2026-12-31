import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { ThreeLogoStage } from './ThreeLogoStage'

type PageHeroProps = {
  eyebrow: string
  title: string
  intro: string
  dark?: boolean
}

export function PageHero({ eyebrow, title, intro }: PageHeroProps) {
  const location = useLocation()
  const isEnglish = location.pathname.startsWith('/en')
  const prefix = isEnglish ? '/en' : '/ar'

  return (
    <section className="scene relative border-b border-white/10 text-white" data-scene="page-hero">
      <div className="scene-layer depth-0 cinematic-grid absolute inset-0" data-depth="0" aria-hidden="true" />
      <div className="scene-layer depth-1 absolute -left-24 -top-10" data-depth="1" aria-hidden="true">
        <div className="hero-glow" />
      </div>

      <div className="container-koura relative z-10 grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="relative z-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="glass-pill mb-6"
          >
            <span className="glass-pill__dot" />
            <span>{eyebrow}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22, rotateX: 12 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="display-font gradient-text max-w-4xl text-balance text-[clamp(2.1rem,5vw,4.2rem)] font-extrabold leading-[1.35]"
            style={{ transformPerspective: 900 }}
          >
            {title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.55 }}
            className="mt-6 max-w-2xl text-lg leading-9 text-stone-300"
          >
            {intro}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.5 }}
            className="mt-8"
          >
            <Link to={`${prefix}/contact/`} className="koura-primary">
              {isEnglish ? 'Start a project' : 'ابدأ مشروعك'}
              {isEnglish ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
            </Link>
          </motion.div>
        </div>

        <ThreeLogoStage isEnglish={isEnglish} compact />
      </div>
    </section>
  )
}
