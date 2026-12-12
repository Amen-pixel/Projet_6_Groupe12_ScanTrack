import { useEffect, useRef, useState } from 'react'

/**
 * Révélation douce au scroll : l'élément monte en fondu quand il entre
 * dans le viewport (une seule fois). Respecte prefers-reduced-motion via CSS.
 */
export function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

/**
 * Inclinaison 3D qui suit le curseur (léger, désactivée en reduced-motion).
 */
export function Tilt({ children, max = 5, className = '' }) {
  const innerRef = useRef(null)

  function onMove(e) {
    const el = innerRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transition = 'transform .12s ease-out'
    el.style.transform = `rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) scale(1.015)`
  }

  function onLeave() {
    const el = innerRef.current
    if (!el) return
    el.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)'
    el.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)'
  }

  return (
    <div className={`tilt-wrap ${className}`} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div ref={innerRef} className="tilt-inner">
        {children}
      </div>
    </div>
  )
}

/**
 * Carte qui se retourne au clic (ou au clavier) : recto / verso en 3D.
 */
export function FlipCard({ front, back, label = 'Retourner la carte' }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div
      className="flip-scene"
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={label}
      title="Cliquez pour retourner"
      onClick={() => setFlipped((current) => !current)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setFlipped((current) => !current)
        }
      }}
    >
      <div className={`flip-inner ${flipped ? 'flipped' : ''}`}>
        <div className="flip-face flip-front">{front}</div>
        <div className="flip-face flip-back">{back}</div>
      </div>
    </div>
  )
}
