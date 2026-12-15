import './ProofSection.css'

export default function ProofSection() {
  const metrics = [
    {
        "value": "04",
        "label": "WEEKS OF COMMON FOUNDATIONS",
        "detail": "Both programs start with the same live cybersecurity foundations. Learn with the founder and external trainers.",
        "weeks": 4,
        "weekStart": 1,
        "phase": "FOUNDATION TRAINING"
    },
    {
        "value": "08",
        "label": "WEEKS OF SPECIALIZATION PROJECT WORK",
        "detail": "The 12-week program continues with a project in your first-choice specialization, supervised by the founder and mentors.",
        "weeks": 8,
        "weekStart": 5,
        "phase": "SPECIALIZATION PROJECT"
    },
    {
        "value": "\u20b94,000",
        "label": "FOUNDATIONS / 4 WEEKS",
        "detail": "The total price, inclusive of 18% GST. Live training, assignments, exams, weekly check-ins and a completion certificate.",
        "facts": ["ONE FULL PAYMENT", "GST INCLUDED"]
    },
    {
        "value": "\u20b98,000",
        "label": "FOUNDATIONS + PROJECT / 12 WEEKS",
        "detail": "The total price, inclusive of 18% GST. Common foundations, a guided specialization project and completion-based certificates.",
        "facts": ["ONE FULL PAYMENT", "GST INCLUDED"]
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
          {metrics.map(item => (
            <div key={item.label} className="proof-card">
              <div className="proof-card__top">
                <span className="proof-card__val">{item.value}</span>
                <span className="proof-card__badge">PROGRAM DETAILS</span>
              </div>
              <h3 className="proof-card__label">{item.label}</h3>
              <p className="proof-card__detail">{item.detail}</p>
              
              <div className="proof-card__facts">
                {item.weeks ? (
                  <div className="proof-week-breakdown">
                    <span className="proof-facts-label">{item.phase} / {item.weeks} WEEKS</span>
                    <div className="proof-week-units" role="img" aria-label={`${item.weeks}-week ${item.phase.toLowerCase()} from week ${item.weekStart} to week ${item.weekStart + item.weeks - 1}`}>
                      {Array.from({ length: item.weeks }, (_, week) => (
                        <span key={week}>W{item.weekStart + week}</span>
                      ))}
                    </div>
                  </div>
                ) : (
                  item.facts.map(fact => <span className="proof-fact-chip" key={fact}>{fact}</span>)
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
