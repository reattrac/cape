import Ferrofluid from '../components/Ferrofluid'
import { PROGRAMS, SPECIALIZATIONS, money } from '../../shared/catalog'
import './Hero.css'

export default function Hero({ onBookClick }) {
  const ferroColors = ['#000000', '#171717', '#080808']

  return (
    <section className="hero-section">
      <div className="hero-bg" style={{ width: '100%', height: '100%', position: 'absolute' }}>
        <Ferrofluid
          dpr={1}
          colors={ferroColors}
          speed={0.35}
          scale={1.4}
          turbulence={0.7}
          fluidity={0.12}
          rimWidth={0.25}
          sharpness={2.0}
          shimmer={1.0}
          glow={1.6}
          flowDirection="down"
          opacity={1}
          mouseInteraction
          mouseStrength={0.7}
          mouseRadius={0.3}
        />
      </div>

      <div className="hero-overlay"></div>

      <div className="hero-content container">
        <h1 className="hero-title">
          LEARN THE CORE. <span className="hero-title--outline">BUILD REAL SKILLS.</span>
        </h1>

        <p className="hero-subtitle">
          Start with shared cybersecurity foundations. Apply what you learn in a specialization project, with live training, weekly check-ins, and personal feedback.
        </p>

        <div className="hero-actions">
          <a href="/programs" className="btn btn--primary">
            Explore Programs <span className="btn-arrow">↓</span>
          </a>
          <button type="button" onClick={onBookClick} className="btn btn--secondary">
            Enroll Now
          </button>
        </div>

        <div className="hero-footer-meta">
          <div className="meta-item">
            <span className="meta-value">{PROGRAMS[0].weeks} WEEKS</span>
            <span className="meta-label">Shared foundations</span>
          </div>
          <div className="meta-item">
            <span className="meta-value">{PROGRAMS[1].weeks - PROGRAMS[0].weeks} WEEKS</span>
            <span className="meta-label">Specialization project</span>
          </div>
          <div className="meta-item">
            <span className="meta-value">{SPECIALIZATIONS.length} TRACKS</span>
            <span className="meta-label">Areas of focus</span>
          </div>
          <div className="meta-item">
            <span className="meta-value">SUNDAYS</span>
            <span className="meta-label">Weekly check ins and feedback</span>
          </div>
          <div className="meta-item">
            <span className="meta-value">{money(PROGRAMS[0].price)} / {money(PROGRAMS[1].price)}</span>
            <span className="meta-label">Total price, GST included</span>
          </div>
        </div>
      </div>
    </section>
  )
}
