import { lazy, Suspense, useEffect, useState } from 'react'
import { motion } from 'motion/react'

const ThreeLogo = lazy(() =>
  import('./ThreeLogo').then((module) => ({ default: module.ThreeLogo })),
)

type ThreeLogoStageProps = {
  isEnglish?: boolean
  compact?: boolean
}

export function ThreeLogoStage({ isEnglish = false, compact = false }: ThreeLogoStageProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88, rotateY: isEnglish ? -16 : 16 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={`relative z-10 overflow-hidden ${compact ? 'three-logo-stage--compact' : ''}`}
    >
      <div
        className="pointer-events-none absolute inset-6 z-0 rounded-full bg-gradient-to-tr from-orange-500/25 via-amber-500/18 to-orange-700/15 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative z-10">
      {mounted ? (
        <Suspense
          fallback={
            <div
              className={compact ? 'h-[260px] lg:h-[380px]' : 'h-[300px] lg:h-[500px]'}
              aria-hidden="true"
            />
          }
        >
          <ThreeLogo />
        </Suspense>
      ) : (
        <div
          className={compact ? 'h-[260px] lg:h-[380px]' : 'h-[300px] lg:h-[500px]'}
          aria-hidden="true"
        />
      )}
      </div>
    </motion.div>
  )
}
