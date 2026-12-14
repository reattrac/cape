import './ProofSection.css'

export default function ProofSection() {
  const metrics = [
    {
        "value": "04",
        "label": "WEEKS OF COMMON FOUNDATIONS",
        "detail": "Both programs start with the same live cybersecurity foundations. Learn with the founder and external trainers."
    },
    {
        "value": "08",
        "label": "WEEKS OF SPECIALIZATION PROJECT WORK",
        "detail": "The 12-week program continues with a project in your first-choice specialization, supervised by the founder and mentors."
    },
    {
        "value": "\u20b94,000",
        "label": "FOUNDATIONS / 4 WEEKS",
        "detail": "The total price, inclusive of 18% GST. Live training, assignments, exams, weekly check-ins and a completion certificate."
    },
    {
        "value": "\u20b98,000",
        "label": "FOUNDATIONS + PROJECT / 12 WEEKS",
        "detail": "The total price, inclusive of 18% GST. Common foundations, a guided specialization project and completion-based certificates."
    }
]

  return (
    <section id="proof" className="proof-section">
      <div className="container">
        <div className="proof-header">
          <span className="section-label">TWO PROGRAMS // ONE SHARED FOUNDATION</span>
          <h2 className="proof-title">
            START WITH THE CORE. <br />
            <span className="proof-title--stroke">CHOOSE HOW FAR TO GO.</span>
          </h2>
          <p className="proof-intro">
            Choose four weeks of foundations or twelve weeks with a specialization project. Fully online, built for college students, and open to anyone interested in cybersecurity.
          </p>
        </div>

        <div className="proof-grid">
          {metrics.map((item, idx) => (
            <div key={idx} className="proof-card">
              <div className="proof-card__top">
                <span className="proof-card__val">{item.value}</span>
                <span className="proof-card__badge">PROGRAM DETAILS</span>
              </div>
              <h3 className="proof-card__label">{item.label}</h3>
              <p className="proof-card__detail">{item.detail}</p>
              
              <div className="proof-card__chart-container">
                <svg viewBox="0 0 300 80" className="proof-card__svg-chart" aria-hidden="true">
                  <defs>
                    <linearGradient id={`proofGrad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--olive-primary)" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="var(--olive-primary)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {idx === 0 && (
                    <>
                      <path d="M 0,70 Q 75,55 150,35 T 300,10 L 300,80 L 0,80 Z" fill={`url(#proofGrad-${idx})`} />
                      <path d="M 0,70 Q 75,55 150,35 T 300,10" fill="none" stroke="var(--olive-primary)" strokeWidth="2.5" />
                      <circle cx="300" cy="10" r="4" fill="var(--olive-primary)" />
                    </>
                  )}

                  {idx === 1 && (
                    <g fill="var(--olive-primary)">
                      <rect x="20" y="50" width="28" height="25" rx="3" opacity="0.4" />
                      <rect x="75" y="40" width="28" height="35" rx="3" opacity="0.6" />
                      <rect x="130" y="28" width="28" height="47" rx="3" opacity="0.8" />
                      <rect x="185" y="16" width="28" height="59" rx="3" opacity="0.9" />
                      <rect x="240" y="5" width="28" height="70" rx="3" opacity="1.0" />
                    </g>
                  )}

                  {idx === 2 && (
                    <>
                      <path d="M 0,65 C 60,65 90,20 160,20 C 230,20 250,10 300,5 L 300,80 L 0,80 Z" fill={`url(#proofGrad-${idx})`} />
                      <path d="M 0,65 C 60,65 90,20 160,20 C 230,20 250,10 300,5" fill="none" stroke="var(--olive-primary)" strokeWidth="2.5" />
                      <circle cx="160" cy="20" r="4" fill="var(--olive-primary)" />
                      <circle cx="300" cy="5" r="4" fill="var(--olive-primary)" />
                    </>
                  )}

                  {idx === 3 && (
                    <>
                      <path d="M 0,75 C 80,70 160,40 300,8 L 300,80 L 0,80 Z" fill={`url(#proofGrad-${idx})`} />
                      <path d="M 0,75 C 80,70 160,40 300,8" fill="none" stroke="var(--olive-primary)" strokeWidth="2.5" />
                      <circle cx="300" cy="8" r="4" fill="var(--olive-primary)" />
                    </>
                  )}
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
