'use client'
import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
}

// the brand lime. Particles are dark-theme only: light mode is a plain white page, and small
// dark specks on a light page read as flying insects, whatever the colour.
const RGB = '209, 243, 102'

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animationRef = useRef<number | null>(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const { resolvedTheme } = useTheme()
  const enabled = resolvedTheme !== 'light'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !enabled) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Initialize particles
    const particleCount = Math.min(50, Math.floor(window.innerWidth / 30))
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.2,
    }))

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    let frameCount = 0
    const animate = () => {
      frameCount++
      // Render every 2nd frame for performance (30fps)
      if (frameCount % 2 === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        particlesRef.current.forEach((particle, i) => {
          // Update position
          particle.x += particle.vx
          particle.y += particle.vy

          // Mouse interaction (only for every 5th particle for performance)
          if (i % 5 === 0) {
            const dx = mouseRef.current.x - particle.x
            const dy = mouseRef.current.y - particle.y
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (dist < 150) {
              particle.vx -= dx * 0.0001
              particle.vy -= dy * 0.0001
            }
          }

          // Boundary check
          if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1
          if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1

          // Draw particle
          ctx.beginPath()
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${RGB}, ${particle.opacity})`
          ctx.fill()
        })

        // Draw connections (limited for performance)
        const maxConnections = 3
        particlesRef.current.forEach((particle, i) => {
          if (i % 3 !== 0) return // Only check every 3rd particle

          let connections = 0
          particlesRef.current.forEach((other, j) => {
            if (i === j || connections >= maxConnections) return

            const dx = particle.x - other.x
            const dy = particle.y - other.y
            const dist = Math.sqrt(dx * dx + dy * dy)

            if (dist < 100) {
              connections++
              ctx.beginPath()
              ctx.moveTo(particle.x, particle.y)
              ctx.lineTo(other.x, other.y)
              ctx.strokeStyle = `rgba(${RGB}, ${0.1 * (1 - dist / 100)})`
              ctx.lineWidth = 0.5
              ctx.stroke()
            }
          })
        })
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('mousemove', handleMouseMove)
      // leave no frozen frame behind when switching to light
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [enabled])

  return (
    <canvas
      ref={canvasRef}
      className='pointer-events-none fixed inset-0 z-0'
      style={{ opacity: 0.6 }}
    />
  )
}
