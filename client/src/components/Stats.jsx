import { useEffect, useRef, useState } from 'react'

const STATS = [
  { target: 12000, label: 'Happy Campers' },
  { target: 85,    label: 'Campsites Across India' },
  { target: 10,    label: 'Years of Adventure' },
  { target: 97,    label: '% Satisfaction' },
]

function CountUp({ target, started }) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!started) return
    let current = 0
    const step  = target / (2000 / 16)
    const timer = setInterval(() => {
      current = Math.min(current + step, target)
      setValue(Math.floor(current))
      if (current >= target) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [started, target])

  return <div className="stat-num">{value.toLocaleString()}</div>
}

export default function Stats() {
  const ref     = useRef(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect() } },
      { threshold: 0.4 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="stats" ref={ref}>
      <div className="stats-grid">
        {STATS.map(s => (
          <div className="stat-item" key={s.label}>
            <CountUp target={s.target} started={started} />
            <p>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
