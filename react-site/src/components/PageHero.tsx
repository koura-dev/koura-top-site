import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'

type PageHeroProps = {
  eyebrow: string
  title: string
  intro: string
  dark?: boolean
}

export function PageHero({ eyebrow, title, intro, dark = true }: PageHeroProps) {
  return (
    <section className={dark ? 'bg-koura-ink text-white' : 'bg-[#f6f7f9] text-koura-ink'}>
      <div className="container-koura py-16 md:py-24">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={dark ? 'mb-5 text-sm font-bold text-koura-orange' : 'mb-5 text-sm font-bold text-koura-orange'}
        >
          {eyebrow}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-5xl text-balance text-[clamp(2.5rem,7vw,5.8rem)] font-extrabold leading-[1.05]"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className={dark ? 'mt-6 max-w-3xl text-lg leading-9 text-white/70' : 'mt-6 max-w-3xl text-lg leading-9 text-[#5b6472]'}
        >
          {intro}
        </motion.p>
        <a
          href="/ar/#contact"
          className="mt-8 inline-flex h-12 items-center gap-3 bg-koura-orange px-6 font-extrabold text-koura-ink"
        >
          ابدأ مشروعك
          <ArrowLeft size={18} />
        </a>
      </div>
    </section>
  )
}
