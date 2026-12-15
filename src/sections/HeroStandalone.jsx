import { useState, useEffect } from 'react'
import Ferrofluid from '../components/Ferrofluid'
import './Hero.css'

export default function HeroStandalone() {
  const [isInverted, setIsInverted] = useState(() =>
    document.documentElement.classList.contains('inverted')
  )

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsInverted(document.documentElement.classList.contains('inverted'))
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => observer.disconnect()
  }, [])

  const ferroColors = isInverted
    ? ['#000000', '#000000', '#000000']
    : ['#ffffff', '#ffffff', '#ffffff']

  return (
    <section className="hero-section" style={{ padding: 0 }}>
      <div className="hero-bg" style={{ width: '100%', height: '100%', position: 'absolute' }}>
        <Ferrofluid
          colors={ferroColors}
          speed={0.5}
          scale={1.6}
          turbulence={1}
          fluidity={0.1}
          rimWidth={0.2}
          sharpness={2.5}
          shimmer={1.25}
          glow={2}
          flowDirection="down"
          opacity={1}
          mouseInteraction
          mouseStrength={1}
          mouseRadius={0.35}
        />
      </div>

      <div className="hero-overlay"></div>

      <div className="hero-content" style={{ margin: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', width: '100%' }}>
        <h1 className="hero-title" style={{ margin: 0 }}>
          WE BUILD WEBSITES THAT <span className="hero-title--outline">STOP SCROLLING.</span>
        </h1>
      </div>
    </section>
  )
}
