import './ProcessSection.css'

export default function ProcessSection() {
  const steps = [
    {
        "num": "01",
        "title": "ENROLL ONLINE",
        "desc": "Share your background and interests. Choose your program and make one full payment, with GST included in the displayed price."
    },
    {
        "num": "02",
        "title": "BUILD THE FOUNDATIONS",
        "desc": "Start at your assigned training intake. Join live, flexible 2-3-hour sessions with the founder and external trainers."
    },
    {
        "num": "03",
        "title": "CHECK IN EVERY SUNDAY",
        "desc": "Record what you completed, what you learned, your blockers and evidence. View manual feedback in your own dashboard."
    },
    {
        "num": "04",
        "title": "FOLLOW YOUR SPECIALIZATION",
        "desc": "In the 12-week program, move into a supervised project based on your first preference. Confirm your choice before it starts."
    },
    {
        "num": "05",
        "title": "BUILD, DOCUMENT, DEFEND",
        "desc": "Complete assignments and exams, deliver project milestones, and present your work in a final project defense."
    },
    {
        "num": "06",
        "title": "COMPLETE & VERIFY",
        "desc": "Meet the completion requirements to earn your certificates. Verify them publicly by unique ID and QR code. Placement assistance is not a job guarantee."
    }
]

  return (
    <section id="process" className="process-section">
      <div className="container">
        <div className="process-header">
          <span className="section-label">HOW IT WORKS // ENROLLMENT TO COMPLETION</span>
          <h2 className="process-title">
            YOUR LEARNING <br />
            <span className="process-title--stroke">PROCESS</span>
          </h2>
        </div>

        <div className="process-grid">
          {steps.map((step) => (
            <div key={step.num} className="process-step-card">
              <span className="step-num">{step.num}</span>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
