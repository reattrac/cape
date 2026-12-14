import React, { useState } from 'react'
import './CaseTelemetryChart.css'

const CASE_CHART_DATA = {
  "grc": {
    "milestones": [
      {
        "month": "W05",
        "val": "SCOPE",
        "pct": 10,
        "label": "Read the brief, boundaries and authorization."
      },
      {
        "month": "W06",
        "val": "PLAN",
        "pct": 25,
        "label": "Choose your methodology and plan the work."
      },
      {
        "month": "W09",
        "val": "BUILD",
        "pct": 60,
        "label": "Execute the project and submit weekly evidence."
      },
      {
        "month": "W11",
        "val": "REPORT",
        "pct": 85,
        "label": "Document findings, limitations and recommendations."
      },
      {
        "month": "W12",
        "val": "DEFEND",
        "pct": 100,
        "label": "Present your work for final evaluation."
      }
    ],
    "bars": [
      {
        "label": "FOUNDATION PHASE",
        "count": "4 WEEKS",
        "pct": 33.33
      },
      {
        "label": "PROJECT PHASE",
        "count": "8 WEEKS",
        "pct": 66.67
      },
      {
        "label": "COMPLETE PROGRAM",
        "count": "12 WEEKS",
        "pct": 100
      }
    ]
  },
  "vapt": {
    "milestones": [
      {
        "month": "W05",
        "val": "SCOPE",
        "pct": 10,
        "label": "Read the brief, boundaries and authorization."
      },
      {
        "month": "W06",
        "val": "PLAN",
        "pct": 25,
        "label": "Choose your methodology and plan the work."
      },
      {
        "month": "W09",
        "val": "BUILD",
        "pct": 60,
        "label": "Execute the project and submit weekly evidence."
      },
      {
        "month": "W11",
        "val": "REPORT",
        "pct": 85,
        "label": "Document findings, limitations and recommendations."
      },
      {
        "month": "W12",
        "val": "DEFEND",
        "pct": 100,
        "label": "Present your work for final evaluation."
      }
    ],
    "bars": [
      {
        "label": "FOUNDATION PHASE",
        "count": "4 WEEKS",
        "pct": 33.33
      },
      {
        "label": "PROJECT PHASE",
        "count": "8 WEEKS",
        "pct": 66.67
      },
      {
        "label": "COMPLETE PROGRAM",
        "count": "12 WEEKS",
        "pct": 100
      }
    ]
  },
  "soc": {
    "milestones": [
      {
        "month": "W05",
        "val": "SCOPE",
        "pct": 10,
        "label": "Read the brief, boundaries and authorization."
      },
      {
        "month": "W06",
        "val": "PLAN",
        "pct": 25,
        "label": "Choose your methodology and plan the work."
      },
      {
        "month": "W09",
        "val": "BUILD",
        "pct": 60,
        "label": "Execute the project and submit weekly evidence."
      },
      {
        "month": "W11",
        "val": "REPORT",
        "pct": 85,
        "label": "Document findings, limitations and recommendations."
      },
      {
        "month": "W12",
        "val": "DEFEND",
        "pct": 100,
        "label": "Present your work for final evaluation."
      }
    ],
    "bars": [
      {
        "label": "FOUNDATION PHASE",
        "count": "4 WEEKS",
        "pct": 33.33
      },
      {
        "label": "PROJECT PHASE",
        "count": "8 WEEKS",
        "pct": 66.67
      },
      {
        "label": "COMPLETE PROGRAM",
        "count": "12 WEEKS",
        "pct": 100
      }
    ]
  },
  "cloud": {
    "milestones": [
      {
        "month": "W05",
        "val": "SCOPE",
        "pct": 10,
        "label": "Read the brief, boundaries and authorization."
      },
      {
        "month": "W06",
        "val": "PLAN",
        "pct": 25,
        "label": "Choose your methodology and plan the work."
      },
      {
        "month": "W09",
        "val": "BUILD",
        "pct": 60,
        "label": "Execute the project and submit weekly evidence."
      },
      {
        "month": "W11",
        "val": "REPORT",
        "pct": 85,
        "label": "Document findings, limitations and recommendations."
      },
      {
        "month": "W12",
        "val": "DEFEND",
        "pct": 100,
        "label": "Present your work for final evaluation."
      }
    ],
    "bars": [
      {
        "label": "FOUNDATION PHASE",
        "count": "4 WEEKS",
        "pct": 33.33
      },
      {
        "label": "PROJECT PHASE",
        "count": "8 WEEKS",
        "pct": 66.67
      },
      {
        "label": "COMPLETE PROGRAM",
        "count": "12 WEEKS",
        "pct": 100
      }
    ]
  }
}

export default function CaseTelemetryChart({ caseId = 'grc', compact = false }) {
  const data = CASE_CHART_DATA[caseId] || CASE_CHART_DATA.grc
  const [activeNode, setActiveNode] = useState(4) // default to M12
  const [timeframe, setTimeframe] = useState('ALL')

  const currentMilestone = data.milestones[activeNode] || data.milestones[4]

  return (
    <div className={`telemetry-chart-widget ${compact ? 'telemetry-chart-widget--compact' : ''}`}>
      {/* Visualizer Header */}
      <div className="telemetry-chart-header">
        <div className="chart-header-title">
          <span className="live-pulse-icon"></span>
          <span className="chart-status-text">SAMPLE PROJECT // TIMELINE</span>
        </div>
        {!compact && (
          <div className="chart-timeframe-tabs">
            {['PLAN', 'BUILD', 'ALL'].map((tf) => (
              <button
                key={tf}
                type="button"
                className={`tf-btn ${timeframe === tf ? 'tf-btn--active' : ''}`}
                onClick={() => { setTimeframe(tf); setActiveNode(tf === 'PLAN' ? 1 : tf === 'BUILD' ? 2 : 4) }}
              >
                {tf}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SVG Interactive Line Chart */}
      <div className="chart-canvas-area">
        <svg viewBox="0 0 500 150" className="chart-svg">
          <defs>
            <linearGradient id={`grad-${caseId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--olive-primary)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--olive-primary)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Background Grid Lines */}
          <line x1="0" y1="30" x2="500" y2="30" stroke="var(--olive-border)" strokeDasharray="3 3" />
          <line x1="0" y1="75" x2="500" y2="75" stroke="var(--olive-border)" strokeDasharray="3 3" />
          <line x1="0" y1="120" x2="500" y2="120" stroke="var(--olive-border)" strokeDasharray="3 3" />

          {/* Shaded Area */}
          <path
            d={`M 20,${130 - (data.milestones[0].pct * 1.0)} 
               Q 120,${130 - (data.milestones[1].pct * 1.0)} 230,${130 - (data.milestones[2].pct * 1.0)} 
               T 360,${130 - (data.milestones[3].pct * 1.0)} 
               T 480,${130 - (data.milestones[4].pct * 1.0)} 
               L 480,140 L 20,140 Z`}
            fill={`url(#grad-${caseId})`}
          />

          {/* Smooth Curve */}
          <path
            d={`M 20,${130 - (data.milestones[0].pct * 1.0)} 
               C 120,${130 - (data.milestones[1].pct * 0.9)} 230,${130 - (data.milestones[2].pct * 1.0)} 360,${130 - (data.milestones[3].pct * 1.05)} 
               T 480,${130 - (data.milestones[4].pct * 1.05)}`}
            fill="none"
            stroke="var(--olive-primary)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Interactive Milestone Nodes */}
          {data.milestones.map((m, idx) => {
            const cx = 20 + idx * 115
            const cy = 130 - (m.pct * 1.02)
            const isActive = activeNode === idx

            return (
              <g key={idx} className="milestone-group" onClick={() => setActiveNode(idx)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActiveNode(idx) } }} role="button" tabIndex="0" aria-label={`${m.month}: ${m.val}`} style={{ cursor: 'pointer' }}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? "7" : "4.5"}
                  fill={isActive ? "var(--olive-primary)" : "var(--beige-bg)"}
                  stroke="var(--olive-primary)"
                  strokeWidth="2.5"
                  className="milestone-dot"
                />
                <text x={cx} y="146" textAnchor="middle" className="milestone-label-x">
                  {m.month}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Dynamic Telemetry Tooltip Node */}
      <div className="chart-active-telemetry">
        <div className="active-meta">
          <span className="meta-period">{currentMilestone.month} CHECKPOINT:</span>
          <span className="meta-val">{currentMilestone.val}</span>
        </div>
        <div className="active-detail">{currentMilestone.label}</div>
      </div>

      {/* Progress Metrics Bar Cluster */}
      {!compact && (
        <div className="chart-bars-cluster">
          {data.bars.map((bar, bIdx) => (
            <div key={bIdx} className="bar-node">
              <div className="bar-node-top">
                <span className="bar-label">{bar.label}</span>
                <span className="bar-val">{bar.count}</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${bar.pct}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
