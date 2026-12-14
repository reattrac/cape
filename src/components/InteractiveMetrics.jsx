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
  const y = 180 - (selectedWeek / p.weeks) * 150
  const curve = `M 0,180 C 150,170 350,${y + 30} 600,${y}`
  return (
    <section className="interactive-metrics-section" id="program-explorer">
      <div className="container">
        <div className="interactive-metrics-header">
          <div className="header-meta">
            <span className="section-label">PROGRAM EXPLORER // YOUR LEARNING PATH</span>
            <span className="live-status-dot"><span className="dot-pulse" />INCLUSIVE PRICING</span>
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
              <div className="svg-curve-container">
                <svg viewBox="0 0 600 200" className="telemetry-svg" role="img" aria-label={`Program timeline illustration, week ${selectedWeek} of ${p.weeks}. Not performance data.`}>
                  <defs><linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--olive-primary)" stopOpacity="0.25" /><stop offset="100%" stopColor="var(--olive-primary)" stopOpacity="0" /></linearGradient></defs>
                  <path d={`${curve} L 600,200 L 0,200 Z`} fill="url(#curveGradient)" /><path d={curve} fill="none" stroke="var(--olive-primary)" strokeWidth="3.5" strokeLinecap="round" /><circle cx="600" cy={y} r="6" fill="var(--olive-primary)" />
                </svg>
                <div className="curve-axis-label">WEEK {selectedWeek} / {phase} / ILLUSTRATIVE TIMELINE</div>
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
