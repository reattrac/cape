import './PhilosophySection.css'

export default function PhilosophySection({ onBookClick }) {
  const manifestoPoints = [
    {
        "num": "01",
        "title": "FOUNDATIONS BEFORE TOOLS",
        "text": "Everyone learns the same core concepts first. Your project then lets you apply them in your chosen specialization."
    },
    {
        "num": "02",
        "title": "SHOW YOUR WORK, EVERY WEEK",
        "text": "Check in every Sunday with your progress, learning, blockers and evidence. Every submission is reviewed by a person."
    },
    {
        "num": "03",
        "title": "YOUR PROJECT. YOUR WORK.",
        "text": "Build individually or in a team, depending on the specialization. You own your work, while respecting authorization and client confidentiality."
    },
    {
        "num": "04",
        "title": "PROGRESS YOU CAN SEE",
        "text": "Your dashboard brings together schedules, submissions, all assessment scores and feedback. Completion certificates are earned, not bought."
    }
]

  return (
    <section id="philosophy" className="philosophy-section">
      <div className="container">
        <div className="philosophy-grid">
          <div className="philosophy-left">
            <span className="section-label">OUR APPROACH // LEARNING WITH ACCOUNTABILITY</span>
            <h2 className="philosophy-title">
              SKILLS BUILT TO LAST
            </h2>
            <p className="philosophy-desc">
              Cybersecurity is more than knowing which tool to run. Build a foundation, understand the work, and learn to explain your decisions with evidence.
            </p>

            <div className="philosophy-quote">
              "Learn the foundations. Find your specialization. Build work you can explain."
              <span>CAPE STUDIO LEARNING APPROACH</span>
            </div>
          </div>

          <div className="manifesto-cards">
            {manifestoPoints.map((point) => (
              <div key={point.num} className="manifesto-card">
                <span className="manifesto-card__num">{point.num}</span>
                <h3 className="manifesto-card__title">{point.title}</h3>
                <p className="manifesto-card__text">{point.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
