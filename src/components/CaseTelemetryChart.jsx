import { useState } from 'react'
import './CaseTelemetryChart.css'

const PROJECT_WORKFLOWS = {
  grc: {
    title: 'CONTROL READINESS WORKFLOW',
    steps: [
      ['DEFINE', 'Set assessment scope and identify applicable controls.'],
      ['GATHER', 'Map control requirements to available evidence.'],
      ['ASSESS', 'Record gaps, risks and evidence limitations.'],
      ['PRIORITIZE', 'Prepare practical, evidence-based improvements.'],
      ['PRESENT', 'Explain the assessment and defend your conclusions.']
    ]
  },
  vapt: {
    title: 'AUTHORIZED LAB WORKFLOW',
    steps: [
      ['SCOPE', 'Confirm written authorization and the isolated lab boundary.'],
      ['PLAN', 'Choose safe assessment methods for the approved environment.'],
      ['ASSESS', 'Review the lab and record reproducible observations.'],
      ['REMEDIATE', 'Prioritize fixes and explain how to verify them.'],
      ['REPORT', 'Present evidence, limitations and recommendations.']
    ]
  },
  soc: {
    title: 'ALERT INVESTIGATION WORKFLOW',
    steps: [
      ['TRIAGE', 'Review prepared alerts and decide what needs investigation.'],
      ['COLLECT', 'Gather relevant records from the supplied dataset.'],
      ['TIMELINE', 'Arrange observations into a supported event sequence.'],
      ['ASSESS', 'Document impact, confidence and remaining questions.'],
      ['RESPOND', 'Recommend a proportionate response and present findings.']
    ]
  },
  cloud: {
    title: 'CLOUD SECURITY REVIEW WORKFLOW',
    steps: [
      ['SCOPE', 'Confirm the sandbox and the configuration under review.'],
      ['IDENTITY', 'Review access paths and permission boundaries.'],
      ['CONFIGURE', 'Assess the supplied settings against security guidance.'],
      ['PRIORITIZE', 'Describe exposure and rank practical improvements.'],
      ['PRESENT', 'Summarize evidence and defend recommendations.']
    ]
  }
}

const FILTERS = {
  PLAN: [0, 1],
  WORK: [2, 3, 4],
  ALL: [0, 1, 2, 3, 4]
}

export default function CaseTelemetryChart({ caseId = 'grc', compact = false }) {
  const workflow = PROJECT_WORKFLOWS[caseId] || PROJECT_WORKFLOWS.grc
  const [activeStep, setActiveStep] = useState(0)
  const [filter, setFilter] = useState('ALL')
  const visibleSteps = FILTERS[filter]
  const selectedStep = workflow.steps[activeStep]

  return (
    <div className={`project-workflow ${compact ? 'project-workflow--compact' : ''}`}>
      <div className="workflow-header">
        <span className="workflow-kicker">12-WEEK PROGRAM / 8-WEEK PROJECT PHASE</span>
        {!compact && (
          <div className="workflow-filters" aria-label="Filter project workflow">
            {Object.keys(FILTERS).map(name => (
              <button
                key={name}
                type="button"
                className={`workflow-filter ${filter === name ? 'is-active' : ''}`}
                onClick={() => {
                  setFilter(name)
                  if (!FILTERS[name].includes(activeStep)) setActiveStep(FILTERS[name][0])
                }}
                aria-pressed={filter === name}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <h4 className="workflow-title">{workflow.title}</h4>

      <ol className="workflow-steps">
        {visibleSteps.map(index => {
          const [title] = workflow.steps[index]
          return (
            <li key={title}>
              <button
                type="button"
                className={`workflow-step ${activeStep === index ? 'is-active' : ''}`}
                onClick={() => setActiveStep(index)}
                aria-pressed={activeStep === index}
              >
                <span className="workflow-step-number">{String(index + 1).padStart(2, '0')}</span>
                <span>{title}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="workflow-detail" aria-live="polite">
        <span>STEP {String(activeStep + 1).padStart(2, '0')} / {selectedStep[0]}</span>
        <p>{selectedStep[1]}</p>
      </div>
    </div>
  )
}
