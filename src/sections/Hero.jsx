import Ferrofluid from '../components/Ferrofluid'
import './Hero.css'

export default function Hero({ onBookClick }) {
  const ferroColors = ['#24301e', '#384730', '#162012']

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
          opacity={0.75}
          mouseInteraction
          mouseStrength={0.7}
          mouseRadius={0.3}
        />
      </div>

      <div className="hero-overlay"></div>

      <div className="hero-content container">
        <div className="hero-header-badge">
          <span className="badge-dot"></span>
          <span className="badge-text">LIVE ONLINE CYBERSECURITY TRAINING</span>
        </div>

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
            <span className="meta-num">01</span>
            <span className="meta-label">4 Weeks of Core Foundations</span>
          </div>
          <div className="meta-item">
            <span className="meta-num">02</span>
            <span className="meta-label">8 Weeks of Project Experience</span>
          </div>
          <div className="meta-item">
            <span className="meta-num">03</span>
            <span className="meta-label">Weekly Check-ins & Feedback</span>
          </div>
        </div>
      </div>
    </section>
  )
}
