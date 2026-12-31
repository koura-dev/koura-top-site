import { useRef } from 'react'
import type { PointerEvent, ReactNode } from 'react'

type Tilt3DCardProps = {
  children: ReactNode
  className?: string
  intensity?: number
}

export function Tilt3DCard({ children, className = '', intensity = 10 }: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    if (event.pointerType === 'touch') return
    const rect = el.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const px = x / rect.width - 0.5
    const py = y / rect.height - 0.5
    el.style.transform = `perspective(1100px) rotateX(${(-py * intensity).toFixed(2)}deg) rotateY(${(px * intensity).toFixed(2)}deg) translateZ(8px)`
    el.style.setProperty('--spot-x', `${x}px`)
    el.style.setProperty('--spot-y', `${y}px`)
    el.style.setProperty('--spot-opacity', '1')
  }

  const handleLeave = () => {
    const el = cardRef.current
    if (!el) return
    el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)'
    el.style.setProperty('--spot-opacity', '0')
  }

  return (
    <div className="tilt-3d-wrap">
      <div
        ref={cardRef}
        className={`tilt-3d-card ${className}`}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        {children}
      </div>
    </div>
  )
}
