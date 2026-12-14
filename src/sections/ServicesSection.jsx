import './ServicesSection.css'

export default function ServicesSection({ onBookClick }) {
  const services = [
    {
        "num": "01",
        "title": "CORE SECURITY FOUNDATIONS",
        "desc": "Everyone starts here: security principles, threats, networks, operating systems, controls and risk.",
        "tag": "WEEKS 01-04",
        "features": [
            "Networking & Systems",
            "Security Principles",
            "Risk & Controls"
        ]
    },
    {
        "num": "02",
        "title": "GOVERNANCE, RISK & COMPLIANCE",
        "desc": "Turn security requirements into an evidence-led readiness assessment, risk register and action plan.",
        "tag": "SPECIALIZATION PROJECT",
        "features": [
            "Readiness Assessment",
            "Risk Register",
            "Control Evidence"
        ]
    },
    {
        "num": "03",
        "title": "VULNERABILITY ASSESSMENT",
        "desc": "Investigate weaknesses in an explicitly authorized lab. Validate findings and document responsible remediation.",
        "tag": "SPECIALIZATION PROJECT",
        "features": [
            "Authorized Labs",
            "Assessment Methods",
            "Remediation Reports"
        ]
    },
    {
        "num": "04",
        "title": "SECURITY OPERATIONS",
        "desc": "Follow the evidence from an alert to an investigation. Document the timeline, analysis and response.",
        "tag": "SPECIALIZATION PROJECT",
        "features": [
            "Alert Triage",
            "Log Analysis",
            "Incident Reporting"
        ]
    },
    {
        "num": "05",
        "title": "CLOUD & APPLICATION SECURITY",
        "desc": "Build a project around access, configuration or application risk in a controlled environment.",
        "tag": "SPECIALIZATION PROJECT",
        "features": [
            "Cloud Configuration",
            "Threat Modeling",
            "Secure Applications"
        ]
    },
    {
        "num": "06",
        "title": "FORENSICS & THREAT INTELLIGENCE",
        "desc": "Work with prepared evidence or sourced intelligence to build a clear, defensible investigation narrative.",
        "tag": "SPECIALIZATION PROJECT",
        "features": [
            "Evidence Analysis",
            "Incident Timelines",
            "Intelligence Reports"
        ]
    }
]

  return (
    <section id="services" className="services-section">
      <div className="container">
        <div className="services-header">
          <span className="section-label">CORE FOUNDATIONS // YOUR SPECIALIZATION</span>
          <h2 className="services-title">
            SHARED FOUNDATIONS <br />
            <span className="services-title--stroke">PERSONAL DIRECTION</span>
          </h2>
          <p className="services-intro">
            Learn the same core curriculum first. In the 12-week program, your project follows your first preference. You can change your choice before the project begins.
          </p>
        </div>

        <div className="services-grid">
          {services.map((item) => (
            <div key={item.num} className="service-card">
              <div className="service-card__top">
                <span className="service-card__num">{item.num}</span>
                <span className="service-card__tag">{item.tag}</span>
              </div>
              <h3 className="service-card__title">{item.title}</h3>
              <p className="service-card__desc">{item.desc}</p>
              <ul className="service-card__features">
                {item.features.map((feat, fIdx) => (
                  <li key={fIdx} className="service-card__feature">{feat}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="services-cta-wrapper">
          <div className="services-cta-text">
            <h4>NOT SURE WHERE TO START?</h4>
            <p>Start with the foundations. Share your interests when you enroll and confirm your direction before your project starts.</p>
          </div>
          <button type="button" onClick={onBookClick} className="btn btn--primary">
            Explore Your Program →
          </button>
        </div>
      </div>
    </section>
  )
}
