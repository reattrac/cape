import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PROGRAMS, SPECIALIZATIONS, money } from '../../shared/catalog'
import './InteractiveMetrics.css'

// Original telemetry panel and styling, repurposed as a program explorer.
export default function InteractiveMetrics() {
  const navigate = useNavigate()
  const [program, setProgram] = useState('project')
  const [week, setWeek] = useState(4)
  const [interest, setInterest] = useState('grc')
  const p = PROGRAMS.find(x => x.id === program)
  const s = SPECIALIZATIONS.find(x => x.id === interest)
  const selectedWeek = Math.min(week, p.weeks)
  const phase = selectedWeek <= 4 ? 'CORE FOUNDATIONS' : selectedWeek < 12 ? 'SPECIALIZATION PROJECT' : 'PROJECT DEFENSE'
  const projectWeeks = Math.max(0, p.weeks - 4)
  const selectedPosition = ((selectedWeek - 0.5) / p.weeks) * 100
  return (
    <section className="interactive-metrics-section" id="program-explorer">
      <div className="container">
        <div className="interactive-metrics-header">
          <div className="header-meta">
            <span className="section-label">PROGRAM EXPLORER // YOUR LEARNING PATH</span>
          </div>
          <h2 className="interactive-title">CHOOSE YOUR PROGRAM.<br /><span className="title-highlight">MAP YOUR NEXT STEP.</span></h2>
          <p className="interactive-subtitle">The same four-week foundation. A different finish line. Explore the program, your preferred specialization, and the work ahead.</p>
        </div>
        <div className="telemetry-dashboard">
          <div className="telemetry-controls">
            <div className="control-group">
              <label className="control-label">SELECT YOUR PROGRAM</label>
              <div className="preset-buttons">{PROGRAMS.map(x => <button key={x.id} type="button" className={`preset-btn ${program === x.id ? 'preset-btn--active' : ''}`} onClick={() => { setProgram(x.id); setWeek(Math.min(week, x.weeks)) }} aria-pressed={program === x.id}>{x.weeks} weeks / {money(x.price)}</button>)}</div>
            </div>
            <div className="control-group">
              <div className="control-header"><label htmlFor="program-week" className="control-label">EXPLORE THE TIMELINE</label><span className="control-value">WEEK {String(selectedWeek).padStart(2, '0')}</span></div>
              <input id="program-week" className="telemetry-slider" type="range" min="1" max={p.weeks} step="1" value={selectedWeek} onChange={e => setWeek(Number(e.target.value))} />
              <div className="slider-range-labels"><span>WEEK 01</span><span>WEEK 04</span><span>WEEK {String(p.weeks).padStart(2, '0')}</span></div>
            </div>
            <div className="control-group">
              <label className="control-label">YOUR AREA OF INTEREST</label>
              <div className="preset-buttons">{SPECIALIZATIONS.map(x => <button key={x.id} type="button" className={`preset-btn ${interest === x.id ? 'preset-btn--active' : ''}`} onClick={() => setInterest(x.id)} aria-pressed={interest === x.id}>{x.short}</button>)}</div>
            </div>
            <div className="control-group">
              <label className="control-label">HOW YOUR PROGRAM WORKS</label>
              <div className="rank-buttons"><span className="rank-btn rank-btn--active">LIVE ONLINE / 2-3 HOUR SESSIONS</span><span className="rank-btn">COMMON CORE / WEEKS 01-04</span><span className="rank-btn">SUNDAY CHECK-INS / MANUAL FEEDBACK</span></div>
            </div>
          </div>
          <div className="telemetry-output">
            <div className="output-primary-card">
              <div className="primary-card-header"><span className="output-tag">{p.label.toUpperCase()}</span><span className="model-badge">GST INCLUDED</span></div>
              <div className="revenue-hero-val">{money(p.price)}</div>
              <p className="revenue-hero-desc">One full payment. {program === 'project' ? `Four weeks of foundations plus eight weeks of project work. Your interest: ${s.name}.` : 'Four weeks of shared cybersecurity foundations. A project-program upgrade is available at separately published pricing.'}</p>
              <div className="program-timeline" role="img" aria-label={`${p.weeks}-week program timeline. Week ${selectedWeek} is selected in the ${phase.toLowerCase()} phase.`}>
                <div className="program-timeline-track">
                  <div className="program-timeline-segment foundations-segment" style={{ flex: `0 0 ${4 / p.weeks * 100}%` }}>
                    <strong>FOUNDATIONS</strong><span>Weeks 1–4</span>
                  </div>
                  {projectWeeks > 0 && <div className="program-timeline-segment project-segment" style={{ flex: `0 0 ${projectWeeks / p.weeks * 100}%` }}>
                    <strong>SPECIALIZATION PROJECT</strong><span>Weeks 5–12</span>
                  </div>}
                  <span className="program-timeline-marker" style={{ left: `${selectedPosition}%` }} />
                </div>
                <div className="program-timeline-caption">SELECTED: WEEK {String(selectedWeek).padStart(2, '0')} / {phase}</div>
              </div>
            </div>
            <div className="output-secondary-grid">
              <div className="stat-node"><span className="node-num">04 WEEKS</span><span className="node-lbl">COMMON FOUNDATIONS</span><span className="node-sub">The same core training in both programs</span></div>
              <div className="stat-node"><span className="node-num">{program === 'project' ? '08 WEEKS' : 'TRAINING'}</span><span className="node-lbl">{program === 'project' ? 'SPECIALIZATION PROJECT' : 'FOUNDATION-ONLY PROGRAM'}</span><span className="node-sub">{program === 'project' ? 'First-preference project allocation' : 'Project work is not included'}</span></div>
              <div className="stat-node"><span className="node-num">{p.weeks} CHECK-INS</span><span className="node-lbl">EVERY SUNDAY</span><span className="node-sub">Progress, evidence and human feedback</span></div>
              <div className="stat-node"><span className="node-num">{program === 'project' ? '02' : '01'} CERTIFICATE{program === 'project' ? 'S' : ''}</span><span className="node-lbl">COMPLETION-BASED</span><span className="node-sub">All requirements must be met</span></div>
            </div>
            <div className="telemetry-cta-bar"><div className="cta-text"><strong>READY TO BUILD YOUR FOUNDATIONS?</strong><span>Confirm your interests in the application. No extra GST at checkout.</span></div><button type="button" onClick={() => navigate(`/apply?program=${program}&interest=${interest}`)} className="btn btn--primary">Enroll in {p.weeks} Weeks &rarr;</button></div>
          </div>
        </div>
      </div>
    </section>
  )
}
