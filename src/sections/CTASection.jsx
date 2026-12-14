import './CTASection.css'

export default function CTASection({ onBookClick }) {
  return (
    <section id="contact" className="cta-section">
      <div className="container">
        <div className="cta-box">
          <div className="cta-badge">
            <span className="badge-dot"></span>
            <span className="badge-text">ROLLING ADMISSIONS // LIVE ONLINE</span>
          </div>

          <h2 className="cta-headline">
            BUILD YOUR <span className="cta-headline--stroke">CYBER SKILLS.</span>
          </h2>

          <p className="cta-description">
            Choose four weeks of core foundations or twelve weeks with a specialization project. One clear price, live teaching and a private dashboard for your progress.
          </p>

          <div className="cta-actions">
            <button type="button" onClick={onBookClick} className="btn btn--primary cta-btn">
              Choose Your Program <span className="btn-arrow">→</span>
            </button>
            <a href="/login" className="btn btn--secondary">
              Student Login
            </a>
          </div>

          <div className="cta-meta">
            <span className="cta-meta-item">4 WEEKS / RS. 4,000</span>
            <span className="cta-meta-item">•</span>
            <span className="cta-meta-item">12 WEEKS / RS. 8,000</span>
            <span className="cta-meta-item">•</span>
            <span className="cta-meta-item">INCLUSIVE OF GST</span>
          </div>
        </div>
      </div>
    </section>
  )
}
