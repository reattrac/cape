import { useState } from 'react'
import CaseTelemetryChart from '../components/CaseTelemetryChart'
import './CaseStudiesSection.css'

export default function CaseStudiesSection() {
  const [activeTab, setActiveTab] = useState(0)

  const caseStudies = [
    {
        "id": "grc",
        "client": "GOVERNANCE, RISK & COMPLIANCE",
        "outcome": "Readiness Assessment",
        "stat": "FROM REQUIREMENTS TO EVIDENCE",
        "detail": "Example project: assess a simulated organization, map controls to evidence, document gaps, and present a prioritized improvement plan. This is a sample brief, not a completed client engagement.",
        "tags": [
            "Simulated Organization",
            "Control Evidence",
            "Readiness Report"
        ],
        "metrics": [
            {
                "label": "Project phase",
                "value": "Weeks 5-12"
            },
            {
                "label": "Working format",
                "value": "Individual / Team"
            },
            {
                "label": "Weekly reporting",
                "value": "Every Sunday"
            },
            {
                "label": "Final evaluation",
                "value": "Project Defense"
            }
        ]
    },
    {
        "id": "vapt",
        "client": "VULNERABILITY ASSESSMENT",
        "outcome": "Authorized Lab Assessment",
        "stat": "FIND. VALIDATE. EXPLAIN.",
        "detail": "Example project: assess an isolated training environment within written scope. Validate findings, document evidence safely, and produce a prioritized remediation report. Never test a target without explicit authorization.",
        "tags": [
            "Authorized Lab",
            "Technical Findings",
            "Remediation"
        ],
        "metrics": [
            {
                "label": "Environment",
                "value": "Isolated Lab"
            },
            {
                "label": "Authorization",
                "value": "Required"
            },
            {
                "label": "Evidence",
                "value": "Sanitized"
            },
            {
                "label": "Final deliverable",
                "value": "Assessment Report"
            }
        ]
    },
    {
        "id": "soc",
        "client": "SECURITY OPERATIONS",
        "outcome": "Incident Investigation",
        "stat": "TURN ALERTS INTO AN ANSWER",
        "detail": "Example project: investigate a prepared set of security alerts, establish a timeline, explain the evidence and recommend a response. Your weekly check-ins show your reasoning, progress and blockers.",
        "tags": [
            "Sample Alerts",
            "Log Analysis",
            "Incident Report"
        ],
        "metrics": [
            {
                "label": "Evidence source",
                "value": "Prepared Dataset"
            },
            {
                "label": "Core activity",
                "value": "Investigation"
            },
            {
                "label": "Progress review",
                "value": "Weekly"
            },
            {
                "label": "Final evaluation",
                "value": "Project Defense"
            }
        ]
    },
    {
        "id": "cloud",
        "client": "CLOUD & APPLICATION SECURITY",
        "outcome": "Security Review",
        "stat": "UNDERSTAND WHAT YOU PROTECT",
        "detail": "Example project: review a sandbox configuration or a demo application. Trace identity, configuration and application risks, then document practical security improvements. Your final brief sets the exact scope and deliverables.",
        "tags": [
            "Sandbox Environment",
            "Threat Modeling",
            "Security Controls"
        ],
        "metrics": [
            {
                "label": "Environment",
                "value": "Sandbox / Demo"
            },
            {
                "label": "Project ownership",
                "value": "Your Work"
            },
            {
                "label": "Supervision",
                "value": "Founder + Mentor"
            },
            {
                "label": "Delivery",
                "value": "Report + Defense"
            }
        ]
    }
]

  const currentCase = caseStudies[activeTab]

  return (
    <section id="cases" className="case-studies-section">
      <div className="container">
        <div className="cases-header">
          <span className="section-label">PROJECT LIBRARY // EXAMPLE BRIEFS</span>
          <h2 className="cases-title">
            SPECIALIZATION <br />
            <span className="cases-title--stroke">PROJECTS.</span>
          </h2>
          <p className="cases-intro">
            Simulated, internal and authorized client projects. Explore sample briefs below. Actual allocations follow your first preference and a defined project scope; a client engagement is not guaranteed.
          </p>
        </div>

        {/* High Performance Interactive Telemetry Console */}
        <div className="telemetry-console">
          <div className="console-nav">
            <div className="console-nav__header">
              <span className="console-nav__badge">EXPLORE A SPECIALIZATION PROJECT</span>
            </div>
            <div className="console-tabs">
              {caseStudies.map((cs, idx) => (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`console-tab ${activeTab === idx ? 'console-tab--active' : ''}`}
                >
                  <span className="tab-num">0{idx + 1}</span>
                  <span className="tab-client">{cs.client}</span>
                  <span className="tab-outcome">{cs.outcome}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="console-display">
            <div className="console-visual">
              <CaseTelemetryChart caseId={currentCase.id} />
              <div className="console-overlay-badge">{currentCase.outcome}</div>
            </div>

            <div className="console-body">
              <div className="console-client-tag">{currentCase.client}</div>
              <h3 className="console-stat-title">{currentCase.stat}</h3>
              <p className="console-detail-text">{currentCase.detail}</p>

              <div className="console-metrics-grid">
                {currentCase.metrics.map((m, mIdx) => (
                  <div key={mIdx} className="console-metric-card">
                    <span className="metric-card__val">{m.value}</span>
                    <span className="metric-card__lbl">{m.label}</span>
                  </div>
                ))}
              </div>

              <div className="console-tags">
                {currentCase.tags.map((tag, tIdx) => (
                  <span key={tIdx} className="case-tag">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
