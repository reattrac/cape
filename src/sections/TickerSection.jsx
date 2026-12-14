import Ticker from '../components/Ticker'
import './TickerSection.css'

export default function TickerSection() {
  return (
    <section className="ticker-section" aria-label="Cybersecurity Learning Ticker">
      <div className="ticker-section__header">
        <span className="section-label">COMMON FOUNDATIONS & SPECIALIZATION PROJECTS</span>
      </div>

      <div className="ticker-stack">
        <Ticker
          text="NETWORKING · LINUX & WINDOWS · SECURITY PRINCIPLES · CYBER RISK & CONTROLS"
          direction="left"
          baseSpeed={50}
          className="ticker-row ticker-row--1"
        />

        <Ticker
          text="GRC · AUTHORIZED VAPT · SECURITY OPERATIONS · CLOUD SECURITY · DIGITAL FORENSICS"
          direction="right"
          baseSpeed={75}
          className="ticker-row ticker-row--2"
        />

        <Ticker
          text="LIVE TRAINING · SUNDAY CHECK-INS · MENTOR FEEDBACK · PROJECT DEFENSE · YOUR OWN WORK"
          direction="left"
          baseSpeed={40}
          className="ticker-row ticker-row--3"
        />
      </div>
    </section>
  )
}
