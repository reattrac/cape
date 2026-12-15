import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePlatform, useAction, dateLabel, dateTimeLabel } from '../lib/platform';
import { checkout } from '../lib/checkout';
import { PROGRAMS, SPECIALIZATIONS, CURRICULUM, money, programById, specializationById } from '../../shared/catalog';
import { Icon, Button, Badge, Empty, PageHeading, Field, Alert, Modal, Stat, UploadField, Evidence } from '../components/UI';
function NoEnrollment() {
  const {
    state
  } = usePlatform();
  const pending = state?.orders?.some(o => o.status === 'created');
  return <><PageHeading eyebrow="YOUR WORKSPACE" title="Your next chapter starts here." description="Choose a program to begin your cybersecurity learning journey." />{pending && <Alert type="warning" title="Enrollment is not confirmed yet.">An order is awaiting verified payment. Do not make a second payment if your first payment is still processing. Check Payments &amp; profile or contact support.</Alert>}<Empty icon="book" title="A place for everything you learn." action={<Button to="/apply" icon="arrow">Complete your enrollment</Button>}>Once your payment is verified, your intake, sessions, check-ins and feedback will appear here.</Empty></>;
}
function Enrolled({
  children
}) {
  const {
    state
  } = usePlatform();
  if (!state?.enrollment) return <NoEnrollment />;
  if (state.enrollment.status !== 'active') return <Alert type="warning" title={`Enrollment ${state.enrollment.status}`}>Contact the founder about your enrollment status. Your payment history is available in Payments &amp; profile.</Alert>;
  return children;
}
export function StudentOverview() {
  const {
    state,
    me
  } = usePlatform();
  if (!state?.enrollment) return <NoEnrollment />;
  const e = state.enrollment,
    p = programById(e.program),
    week = Math.min(p.weeks, e.week),
    approved = state.checkins.filter(c => c.status === 'approved').length,
    percent = Math.round(approved / p.weeks * 100),
    spec = specializationById(e.specialization);
  const next = state.sessions.filter(s => new Date(s.startsAt) > new Date()).sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const recent = [...state.checkins, ...state.submissions].filter(s => s.feedback).sort((a, b) => (b.reviewedAt || b.submittedAt).localeCompare(a.reviewedAt || a.submittedAt)).slice(0, 2);
  return <Enrolled><PageHeading eyebrow="A LITTLE PROGRESS, EVERY DAY." title={`Good to see you, ${me.name.split(' ')[0]}.`} description="Here is where you are, and what comes next." action={<Button to="/dashboard/checkins" icon="arrow">Weekly check-in</Button>} /><div className="student-banner"><div className="banner-icon"><Icon name="spark" size={26} /></div><div><strong>{e.week === 0 ? 'Your foundation is next.' : e.week <= 4 ? 'Start strong. Stay curious.' : 'From learning to doing.'}</strong><p>{e.week === 0 ? `Your training starts ${dateLabel(e.startDate)}. Your session calendar will appear below.` : e.week <= 4 ? 'Focus on the core concepts. They will connect everything you build later.' : 'This is where the foundations become your own work. Keep your evidence and learning visible.'}</p></div><span className="banner-tag">{e.week === 0 ? 'UPCOMING INTAKE' : e.week <= 4 ? 'FOUNDATION PHASE' : 'PROJECT PHASE'}</span></div><div className="stats-grid"><Stat label="Your program" value={e.week === 0 ? 'Starting soon' : `Week ${week}`} detail={`${p.weeks}-week ${e.program === 'project' ? 'training + project' : 'foundation'} program`} icon="calendar" /><Stat label="Check-ins approved" value={`${approved} / ${p.weeks}`} detail="Progress based on reviewed work" icon="check" /><Stat label="Specialization" value={spec?.short || 'Not selected'} detail="Your first-choice project direction" icon={spec?.icon || 'shield'} /><Stat label="Awaiting feedback" value={state.checkins.filter(c => c.status === 'pending').length + state.submissions.filter(c => c.status === 'pending').length} detail="Every submission is manually reviewed" icon="file" /></div><div className="dashboard-columns"><div className="stack"><section className="panel journey-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR LEARNING JOURNEY</span><h2>One step closer.</h2></div><span className="progress-total">{percent}<small>%</small></span></div><div className="journey-stages"><div className={week <= 4 ? 'current' : 'complete'}><span><Icon name={week > 4 ? 'check' : 'book'} size={16} /></span><div><strong>Core foundations</strong><small>Weeks 1-4</small></div>{week > 4 && <Badge status="active">Phase complete</Badge>}</div>{e.program === 'project' && <div className={week >= 5 ? 'current' : ''}><span><Icon name="folder" size={16} /></span><div><strong>Specialization project</strong><small>Weeks 5-12</small></div>{week >= 5 && <Badge status="pending">In progress</Badge>}</div>}</div><div className="week-blocks">{Array.from({
              length: p.weeks
            }, (_, i) => {
              const c = state.checkins.find(x => x.week === i + 1);
              return <Link to="/dashboard/checkins" key={i} className={`${c?.status === 'approved' ? 'done' : ''} ${e.week === i + 1 ? 'current' : ''}`} title={`Week ${i + 1}: ${c?.status || 'not submitted'}`}><span>{c?.status === 'approved' ? <Icon name="check" size={13} /> : String(i + 1).padStart(2, '0')}</span><small>W{i + 1}</small></Link>;
            })}</div><div className="panel-bottom"><span><span className="legend-square done" />Approved check-in <span className="legend-square current" />Current week</span><Link to="/dashboard/learning">View learning plan<Icon name="arrow" size={14} /></Link></div></section><section className="panel"><div className="panel-heading"><div><span className="eyebrow">STAY IN THE LOOP</span><h2>Your next live session.</h2></div><Icon name="video" size={22} /></div>{next ? <div className="session-feature"><div className="session-date"><span>{dateLabel(next.startsAt, {
                  month: 'short'
                })}</span><strong>{dateLabel(next.startsAt, {
                  day: '2-digit'
                })}</strong></div><div><Badge status="active">Live online</Badge><h3>{next.title}</h3><p>{dateTimeLabel(next.startsAt)} &middot; {next.minutes / 60} hours</p><small>{next.host}</small></div>{next.url ? <Button href={next.url} variant="secondary" target="_blank" rel="noopener noreferrer" icon="external">Join session</Button> : <span className="muted">Link to follow</span>}</div> : <div className="inline-empty"><Icon name="calendar" /><p>Your trainer has not published the next session yet.</p></div>}</section><section className="panel"><div className="panel-heading"><div><span className="eyebrow">FEEDBACK THAT MOVES YOU FORWARD</span><h2>A note on your work.</h2></div><Icon name="mail" size={21} /></div>{recent.length ? recent.map((r, i) => <div className="feedback-item" key={r.id}><span className="feedback-avatar"><Icon name="shield" size={18} /></span><div><div className="row-between"><strong>{r.week ? `Week ${r.week} check-in` : state.assessments.find(a => a.id === r.assessmentId)?.title}</strong>{typeof r.score === 'number' && <span className="score-pill">{r.score}/100</span>}</div><p>{r.feedback}</p><small>Founder review &middot; {dateLabel(r.reviewedAt || r.submittedAt)}</small></div></div>) : <p className="muted">Your feedback will appear after your first review.</p>}</section></div><div className="stack"><section className="focus-card"><div className="focus-top"><span className="eyebrow light">YOUR CURRENT FOCUS</span><Icon name={spec?.icon || 'shield'} size={26} /></div><h2>{state.project?.title || 'Build a strong foundation.'}</h2><p>{state.project ? 'Turn your findings into a clear, defensible security assessment.' : 'Understand the principles, systems and practices behind cybersecurity.'}</p><div className="focus-meta"><span>{state.project?.type || 'Core training'}</span><span>{spec?.short || 'All domains'}</span></div><div className="focus-divider" /><small>{state.project ? `${state.project.milestones.filter(m => m.status === 'approved').length} of ${state.project.milestones.length} milestones approved` : 'Weeks 1-4 - common to both programs'}</small><Button to={state.project ? '/dashboard/project' : '/dashboard/learning'} variant="lime" className="full-width" icon="arrow">{state.project ? 'Open your project' : 'Open your learning plan'}</Button></section><section className="panel checklist-panel"><span className="eyebrow">KEEP YOUR MOMENTUM</span><h3>Next on your list.</h3><Link to="/dashboard/checkins"><span className="task-icon"><Icon name="calendar" size={18} /></span><div><strong>Your Sunday check-in</strong><small>{e.deadline ? `Due ${dateLabel(e.deadline)} - ${state.settings.checkinHour} IST` : 'Opens when training begins'}</small></div><Icon name="arrow" size={15} /></Link><Link to="/dashboard/assessments"><span className="task-icon"><Icon name="file" size={18} /></span><div><strong>Assignments &amp; scores</strong><small>Review what is open this week</small></div><Icon name="arrow" size={15} /></Link><Link to="/dashboard/project"><span className="task-icon"><Icon name="target" size={18} /></span><div><strong>Your specialization</strong><small>{e.week >= 5 ? 'Put your first choice into practice' : 'Confirm before the project phase'}</small></div><Icon name="arrow" size={15} /></Link></section>{state.announcements[0] && <section className="announcement-card"><span className="eyebrow"><Icon name="bell" size={14} />FROM YOUR TRAINING TEAM</span><h3>{state.announcements[0].title}</h3><p>{state.announcements[0].body}</p></section>}</div></div></Enrolled>;
}
export function StudentLearning() {
  const {
    state
  } = usePlatform();
  const [reading, setReading] = useState(null);
  return <Enrolled><PageHeading eyebrow="THE FOUNDATION FOR EVERYTHING ELSE" title="Your learning, in one place." description="Live sessions, learning materials and the concepts you are building on." /><div className="curriculum-grid">{CURRICULUM.map(w => <div className={`curriculum-card ${state.enrollment?.week === w.week ? 'current' : ''}`} key={w.week}><span className="eyebrow">WEEK 0{w.week}</span><h3>{w.short}</h3><ul>{w.topics.map(t => <li key={t}>{t}</li>)}</ul><Badge status={state.enrollment?.week > w.week ? 'approved' : state.enrollment?.week === w.week ? 'active' : 'neutral'}>{state.enrollment?.week > w.week ? 'Past phase' : state.enrollment?.week === w.week ? 'Current phase' : 'Upcoming'}</Badge></div>)}</div><div className="space-top"><div className="panel-heading"><h2>Live session calendar</h2><span className="muted">All times in IST</span></div><div className="panel">{state.sessions.length ? state.sessions.sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map(s => <div className="resource-row" key={s.id}><span className="resource-icon"><Icon name="video" /></span><div><h3>{s.title}</h3><p>{dateTimeLabel(s.startsAt)} &middot; {s.minutes} minutes &middot; {s.host}</p><small>{s.notes}</small></div>{s.url ? <Button href={s.url} variant="secondary" target="_blank" rel="noopener noreferrer" icon="external">Open meeting</Button> : <Badge status="neutral">Link not published</Badge>}</div>) : <Empty icon="calendar" title="Your next session is being planned.">Your trainer will publish the date, time and meeting link here.</Empty>}</div></div><div className="space-top"><div className="panel-heading"><h2>Your learning resources</h2><span className="muted">Unlocked with your program week</span></div><div className="resource-grid">{state.resources.map(r => <article className="panel resource-card" key={r.id}><span className="resource-icon"><Icon name="book" /></span><Badge status="neutral">Week {r.week} &middot; {r.type}</Badge><h3>{r.title}</h3><p>{r.content?.slice(0, 110)}{r.content?.length > 110 ? '...' : ''}</p><button className="text-link" onClick={() => setReading(r)}>Open resource<Icon name="arrow" size={16} /></button></article>)}</div>{!state.resources.length && <Empty title="Resources will open with your training.">Published learning materials will appear here when you reach the relevant week.</Empty>}</div>{state.settings.attendanceMode === 'manual' && <div className="panel space-top"><h2>Attendance record</h2>{state.attendance.length ? <div className="table-wrap"><table><thead><tr><th>Session</th><th>Attendance</th></tr></thead><tbody>{state.attendance.map(a => <tr key={a.id}><td>{state.sessions.find(s => s.id === a.sessionId)?.title || 'Session'}</td><td><Badge status={a.status === 'present' ? 'approved' : 'neutral'}>{a.status}</Badge></td></tr>)}</tbody></table></div> : <p className="muted">No attendance has been recorded yet.</p>}</div>}{reading && <Modal title={reading.title} onClose={() => setReading(null)}><p className="preserve prose">{reading.content}</p>{reading.url && <Button href={reading.url} target="_blank" rel="noopener noreferrer" icon="external">Open linked material</Button>}</Modal>}</Enrolled>;
}
export function StudentCheckins() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const e = state?.enrollment,
    max = e ? programById(e.program).weeks : 4;
  const [week, setWeek] = useState(Math.min(max, Math.max(1, e?.week || 1)));
  const existing = state.checkins.find(c => c.week === week);
  const blank = {
    completed: '',
    learned: '',
    hours: 0,
    progress: 'on_track',
    blockers: '',
    nextGoals: '',
    links: '',
    files: []
  };
  const [form, setForm] = useState({
    ...blank,
    ...existing,
    links: (existing?.links || []).join('\n')
  });
  useEffect(() => {
    setForm({
      ...blank,
      ...existing,
      links: (existing?.links || []).join('\n')
    });
  }, [week, existing?.id, existing?.status]);
  const set = (k, v) => setForm(f => ({
    ...f,
    [k]: v
  }));
  const editable = !existing || ['draft', 'revision', 'needs_support'].includes(existing.status);
  async function save(draft) {
    await run(() => mutate('/api/checkins', {
      ...form,
      week,
      hours: Number(form.hours),
      links: form.links.split('\n').map(x => x.trim()).filter(Boolean),
      status: draft ? 'draft' : 'pending'
    }), draft ? 'Your draft is saved.' : 'Your check-in is submitted for review.');
  }
  return <Enrolled><PageHeading eyebrow="SHOW THE WORK BEHIND YOUR PROGRESS" title="Your weekly check-in." description="What you did. What you learned. Where you need a hand." action={<span className="deadline-chip"><Icon name="calendar" size={17} />Every Sunday &middot; {state.settings.checkinHour} IST</span>} />{e?.week === 0 ? <Empty icon="calendar" title="Your first check-in opens when training begins.">Start date: {dateLabel(e.startDate)}.</Empty> : <div className="checkin-layout"><section className="panel checkin-main"><div className="panel-heading"><div><span className="eyebrow">{week <= 4 ? 'FOUNDATION PHASE' : 'PROJECT PHASE'}</span><h2>Week {String(week).padStart(2, '0')} progress</h2></div><Badge status={existing?.status || 'neutral'}>{existing?.status?.replaceAll('_', ' ') || 'Not submitted'}</Badge></div>{existing?.feedback && <Alert title="Your founder's feedback">{existing.feedback}{typeof existing.score === 'number' && <p><strong>Score: {existing.score}/100</strong></p>}</Alert>}{editable ? <form onSubmit={ev => {
          ev.preventDefault();
          save(false);
        }}><Field label="What did you complete this week? *" hint="Be specific about tasks, exercises or project deliverables."><textarea required minLength={10} rows={4} value={form.completed} onChange={ev => set('completed', ev.target.value)} placeholder="This week, I worked on..." /></Field><Field label="What did you learn? *"><textarea required minLength={5} rows={3} value={form.learned} onChange={ev => set('learned', ev.target.value)} placeholder="A concept, tool or approach that clicked..." /></Field><div className="form-grid"><Field label="Hours spent this week *"><input type="number" required min={0} max={100} value={form.hours} onChange={ev => set('hours', ev.target.value)} /></Field><Field label="How is your progress?"><select value={form.progress} onChange={ev => set('progress', ev.target.value)}><option value="on_track">On track</option><option value="behind">A little behind</option><option value="blocked">Blocked - I need support</option></select></Field></div><Field label="Challenges or blockers (optional)"><textarea rows={3} value={form.blockers} onChange={ev => set('blockers', ev.target.value)} placeholder="Where could your mentor help?" /></Field><Field label="What will you focus on next week? *"><textarea required minLength={5} rows={3} value={form.nextGoals} onChange={ev => set('nextGoals', ev.target.value)} /></Field><Field label="Evidence links (optional)" hint="One link per line, up to five. Do not share credentials or confidential client data."><textarea rows={2} value={form.links} onChange={ev => set('links', ev.target.value)} placeholder="https://github.com/..." /></Field><UploadField value={form.files} onChange={ids => set('files', ids)} /><div className="form-navigation"><Button variant="secondary" type="button" disabled={busy} onClick={() => save(true)}>Save draft</Button><Button type="submit" loading={busy} icon="arrow">{existing?.status === 'revision' ? 'Submit revision' : 'Submit check-in'}</Button></div></form> : <><Evidence record={existing} /><div className="submission-meta"><span>{existing.hours} hours &middot; {existing.progress.replaceAll('_', ' ')}</span><span>Submitted {dateLabel(existing.submittedAt)}{existing.late ? ' (late)' : ''}</span></div><Alert>Your submitted work is locked while it is reviewed. Your founder can request a revision when changes are needed.</Alert></>}</section><aside className="stack"><section className="panel checkin-timeline"><span className="eyebrow">YOUR CHECK-IN HISTORY</span><h3>One week at a time.</h3>{Array.from({
            length: max
          }, (_, i) => {
            const w = i + 1,
              c = state.checkins.find(x => x.week === w),
              locked = w > (e?.week || 0);
            return <button key={w} disabled={locked} onClick={() => setWeek(w)} className={week === w ? 'active' : ''}><span className={`timeline-marker ${c?.status === 'approved' ? 'complete' : ''}`}>{c?.status === 'approved' ? <Icon name="check" size={13} /> : locked ? <Icon name="lock" size={12} /> : String(w).padStart(2, '0')}</span><div><strong>Week {w}</strong><small>{locked ? 'Not open yet' : c?.status?.replaceAll('_', ' ') || 'Not submitted'}</small></div>{week === w && <Icon name="arrow" size={15} />}</button>;
          })}</section><div className="tip-card"><Icon name="spark" size={22} /><h3>Make it useful, not perfect.</h3><p>A clear, honest update helps your mentor give better feedback. Include what is not working, too.</p></div></aside></div>}</Enrolled>;
}
export function StudentProject() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [pref, setPref] = useState(state.enrollment?.specialization || ''),
    [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    response: '',
    link: '',
    files: []
  });
  const e = state.enrollment,
    project = state.project;
  function open(m) {
    setSelected(m);
    setForm({
      response: m.response || '',
      link: m.link || '',
      files: m.files || []
    });
  }
  async function save(ev) {
    ev.preventDefault();
    const r = await run(() => mutate('/api/project/milestone', {
      ...form,
      milestoneId: selected.id
    }), 'Milestone submitted for review.');
    if (r) setSelected(null);
  }
  return <Enrolled><PageHeading eyebrow="PUT YOUR KNOWLEDGE TO WORK" title="A direction that is yours." description="Your first-choice specialization. A clearly scoped project. Evidence of what you can do." />{e?.week < 5 && <section className="panel preference-panel"><Icon name="target" size={30} /><div><h2>Your specialization preference</h2><p>Change this before your project phase starts. It locks at the beginning of week 5.</p><form onSubmit={ev => {
          ev.preventDefault();
          run(() => mutate('/api/preferences', {
            specialization: pref
          }), 'Your first preference is updated.');
        }} className="inline-form"><Field label="First preference"><select value={pref} onChange={ev => setPref(ev.target.value)}>{SPECIALIZATIONS.filter(s => state.settings.enabledSpecializations.includes(s.id)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field><Button loading={busy} type="submit">Save preference</Button></form></div></section>}{e?.program === 'foundation' ? <Empty icon="folder" title="Ready to go beyond the foundations?" action={<Button to="/dashboard/account" icon="arrow">Explore an upgrade</Button>}>Specialization projects are part of the 12-week program. You can request an upgrade at the separately published price.</Empty> : !project ? <Empty icon="folder" title={e?.week < 5 ? 'Your project phase is ahead.' : 'Your project is awaiting allocation.'}>Your chosen direction is {specializationById(e?.specialization)?.name}. {e?.week < 5 ? 'Complete the common foundations first.' : 'The founder will publish your brief and mentor details here.'}</Empty> : <><section className="project-hero"><div><div className="row"><Badge status="active">{project.type} project</Badge><Badge status="neutral">{project.format}{project.teamLabel ? ' / ' + project.teamLabel : ''}</Badge></div><h2>{project.title}</h2><p>{project.brief}</p><div className="project-meta"><span><Icon name="shield" size={16} />{specializationById(e.specialization)?.name}</span><span><Icon name="users" size={16} />{project.mentor || 'Mentor to be confirmed'}</span></div></div><div className="project-progress"><strong>{project.milestones.filter(m => m.status === 'approved').length}<span>/{project.milestones.length}</span></strong><small>milestones approved</small></div></section><div className="two-col gap-lg space-top"><div className="panel"><span className="eyebrow">BOUNDARIES MATTER</span><h3>Scope &amp; authorization</h3><p className="preserve">{project.scope}</p></div><div className="panel"><span className="eyebrow">WHAT YOU ARE BUILDING</span><h3>Your final deliverables</h3><p className="preserve">{project.deliverables}</p></div></div><div className="panel space-top"><div className="panel-heading"><h2>Your project milestones</h2><span className="muted">Each milestone is reviewed manually</span></div>{project.milestones.map((m, i) => <div className="milestone-row" key={m.id}><span className={`milestone-number ${m.status === 'approved' ? 'done' : ''}`}>{m.status === 'approved' ? <Icon name="check" size={17} /> : String(i + 1).padStart(2, '0')}</span><div><h3>{m.title}</h3><p>Target: week {m.dueWeek}{m.feedback ? ' - ' + m.feedback : ''}</p></div><Badge status={m.status}>{m.status.replaceAll('_', ' ')}</Badge><Button variant="secondary" onClick={() => open(m)} icon="arrow">{['not_started', 'revision', 'needs_support'].includes(m.status) ? 'Add your work' : 'View submission'}</Button></div>)}</div><Alert title="Your work, responsibly shared">You own your work. Follow any client confidentiality, supplied-material and portfolio rules: {project.portfolioRules || 'Remove secrets, personal data and restricted evidence before publishing anything.'} Team projects still use individual dashboards and submissions.</Alert></>}{selected && <Modal title={selected.title} onClose={() => setSelected(null)} wide>{selected.feedback && <Alert title="Mentor feedback">{selected.feedback}</Alert>}{['not_started', 'revision', 'needs_support'].includes(selected.status) ? <form onSubmit={save}><Field label="Explain your work and findings *"><textarea required minLength={10} rows={7} value={form.response} onChange={ev => setForm({
            ...form,
            response: ev.target.value
          })} /></Field><Field label="Deliverable link (optional)"><input type="url" value={form.link} onChange={ev => setForm({
            ...form,
            link: ev.target.value
          })} /></Field><UploadField value={form.files} onChange={files => setForm({
          ...form,
          files
        })} /><Button type="submit" loading={busy} icon="arrow">Submit milestone</Button></form> : <Evidence record={selected} />}</Modal>}</Enrolled>;
}
export function StudentAssessments() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [selected, setSelected] = useState(null),
    [form, setForm] = useState({
      response: '',
      link: '',
      files: []
    });
  function open(a) {
    setSelected(a);
    const old = state.submissions.find(s => s.assessmentId === a.id);
    setForm({
      response: old?.response || '',
      link: old?.link || '',
      files: old?.files || []
    });
  }
  const submission = selected ? state.submissions.find(s => s.assessmentId === selected.id) : null;
  const editable = !submission || ['revision', 'needs_support'].includes(submission.status);
  async function save(ev) {
    ev.preventDefault();
    const r = await run(() => mutate('/api/submissions', {
      ...form,
      assessmentId: selected.id
    }), 'Your assessment is submitted.');
    if (r) setSelected(null);
  }
  return <Enrolled><PageHeading eyebrow="LEARNING YOU CAN EXPLAIN" title="Your work. Your feedback. Your scores." description="Assignments, exams and project defense. Every assessment is reviewed by a person." /><div className="panel"><div className="table-wrap"><table><thead><tr><th>Assessment</th><th>Opens</th><th>Status</th><th>Score</th><th /></tr></thead><tbody>{state.assessments.map(a => {
              const s = state.submissions.find(x => x.assessmentId === a.id),
                locked = a.week > (state.enrollment?.week || 0);
              return <tr key={a.id}><td><strong>{a.title}</strong><small className="table-sub">{a.kind} &middot; {a.required ? 'Required' : 'Optional'}</small></td><td>Week {a.week}</td><td><Badge status={locked ? 'neutral' : s?.status || 'active'}>{locked ? 'Upcoming' : s?.status || 'Open'}</Badge></td><td>{typeof s?.score === 'number' ? <strong>{s.score}/100</strong> : <span className="muted">Not graded</span>}</td><td><Button variant="secondary" disabled={locked} onClick={() => open(a)}>{locked ? 'Locked' : s && !['revision', 'needs_support'].includes(s.status) ? 'View feedback' : 'Open assessment'}</Button></td></tr>;
            })}</tbody></table></div>{!state.assessments.length && <Empty title="Assessments have not been published yet.">Your founder will add the requirements and instructions here.</Empty>}</div><Alert title="Completion criteria">The current pass threshold is {state.settings.passScore}/100. {state.settings.criteriaConfirmed ? 'These requirements have been confirmed by your founder.' : 'The founder has not finalized the criteria yet.'} All scores are visible to you. Exams and defense submissions are manually evaluated; this is not a proctored exam environment.</Alert>{selected && <Modal title={selected.title} onClose={() => setSelected(null)} wide><Badge status="neutral">{selected.kind} &middot; Week {selected.week}</Badge><p className="prose preserve">{selected.instructions}</p>{submission?.feedback && <Alert title={typeof submission.score === 'number' ? `Your score: ${submission.score}/100` : 'Your feedback'}>{submission.feedback}</Alert>}{editable ? <form onSubmit={save}><Field label={selected.kind === 'defense' ? 'Defense summary and presentation notes *' : 'Your response *'}><textarea required minLength={10} rows={7} value={form.response} onChange={ev => setForm({
            ...form,
            response: ev.target.value
          })} /></Field><Field label="Supporting link (optional)"><input type="url" value={form.link} onChange={ev => setForm({
            ...form,
            link: ev.target.value
          })} /></Field><UploadField value={form.files} onChange={files => setForm({
          ...form,
          files
        })} /><Button type="submit" loading={busy} icon="arrow">Submit for review</Button></form> : <Evidence record={submission} />}</Modal>}</Enrolled>;
}
export function StudentCertificates() {
  const {
    state
  } = usePlatform();
  return <Enrolled><PageHeading eyebrow="EARNED, NOT JUST ATTENDED" title="Make your progress verifiable." description="Certificates are issued after the founder confirms every completion requirement." /><div className="certificate-grid">{['training', ...(state.enrollment?.program === 'project' ? ['project'] : [])].map(type => {
        const cert = state.certificates.find(c => c.type === type && c.status === 'valid'),
          criteria = state.eligibility[type];
        return <article className="panel certificate-card" key={type}><div className="certificate-art"><div className="certificate-lines"><span /><span /><span /></div><Icon name="award" size={52} /><span>{type === 'training' ? 'FOUNDATIONS' : 'SPECIALIZATION'}</span></div><h2>{type === 'training' ? 'Training' : 'Project'} completion</h2>{cert ? <><Badge status="approved">Certificate issued</Badge><p>Issued {dateLabel(cert.issuedAt)}</p><code>{cert.id}</code><div className="certificate-actions"><Button href={`/api/certificates/${cert.id}/print`} target="_blank" rel="noopener noreferrer" icon="download">Print / save certificate</Button><Link className="text-link" to={`/verify/${cert.id}`} target="_blank">Verify certificate<Icon name="external" size={15} /></Link></div></> : <><Badge status={criteria?.eligible ? 'active' : 'neutral'}>{criteria?.eligible ? 'Ready for founder approval' : 'Requirements in progress'}</Badge><ul className="requirements-list">{criteria?.reasons.map(r => <li key={r}><Icon name="clock" size={15} />{r}</li>)}</ul>{criteria?.eligible && <p>The founder can now issue your certificate. It will appear here once approved.</p>}</>}</article>;
      })}</div><Alert title="Verification without oversharing">Each certificate has a unique ID and a QR code. The public record shows your name, program, issue date and certificate status &mdash; never your email, scores or payment details.</Alert></Enrolled>;
}
export function StudentAccount() {
  const {
      state,
      me,
      config,
      mutate,
      reload,
      notify
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const e = state.enrollment;
  async function upgrade() {
    const r = await run(async () => {
      const payment = await checkout({
        program: 'project',
        upgrade: true,
        user: me,
        brand: state.settings.brand
      });
      await reload();
      return payment;
    });
    if (r) notify(r.status === 'paid' ? 'Your program is upgraded.' : r.message);
  }
  return <><PageHeading eyebrow="YOUR ENROLLMENT DETAILS" title="Everything in order." description="Your profile, payment history and program options." /><div className="two-col gap-lg"><section className="panel"><h2>Your profile</h2><dl className="details-list"><div><dt>Full name</dt><dd>{me.name}</dd></div><div><dt>Google email</dt><dd>{me.email}</dd></div><div><dt>College</dt><dd>{state.application?.college || 'Not provided'}</dd></div><div><dt>Program</dt><dd>{programById(e?.program)?.label || 'Not enrolled'}</dd></div><div><dt>Start date</dt><dd>{dateLabel(e?.startDate)}</dd></div><div><dt>First preference</dt><dd>{specializationById(e?.specialization || state.application?.preference)?.name || 'Not selected'}</dd></div></dl><p className="muted">Contact the founder to correct profile or billing information.</p></section><section className="panel"><span className="eyebrow">YOUR NEXT STEP</span>{e?.program === 'foundation' ? <><h2>Go from foundations to a project.</h2><p>Add the specialization project phase. Upgrade pricing is separate from the standard program fee. Self-service upgrades are available through foundation week four and preserve your original start date; contact the founder for a later project schedule.</p>{state.settings.upgradePrice && e.week <= 4 ? <><div className="upgrade-price">{money(state.settings.upgradePrice)}<small>inclusive of 18% GST</small></div><Button onClick={upgrade} loading={busy} icon="arrow">{config.demo ? 'Demo upgrade checkout' : 'Upgrade your program'}</Button></> : <><Alert title={e.week > 4 ? "Agree your project schedule first" : "Upgrade price not published yet"}>No payment is taken here. Request pricing and schedule details from your founder.</Alert><Button onClick={() => run(() => mutate('/api/upgrade-requests', {}), 'Your upgrade request has been sent.')} disabled={Boolean(state.upgradeRequest)} loading={busy}>{state.upgradeRequest ? 'Upgrade requested' : 'Request upgrade details'}</Button></>}</> : <><h2>{e ? 'You are on the full journey.' : 'Choose your learning path.'}</h2><p>{e ? 'Your 12-week program includes the common foundations and a specialization project. Your progress and requirements are in your dashboard.' : 'Complete your application to join the next training intake.'}</p><Button to={e ? '/dashboard' : '/apply'} variant="secondary" icon="arrow">{e ? 'Back to your progress' : 'Explore enrollment'}</Button></>}</section></div><section className="panel space-top"><div className="panel-heading"><h2>Your payment history</h2><Icon name="lock" size={19} /></div>{state.orders.length ? <div className="table-wrap"><table><thead><tr><th>Program</th><th>Date</th><th>Total, GST included</th><th>Status</th><th /></tr></thead><tbody>{state.orders.map(o => <tr key={o.id}><td><strong>{programById(o.program)?.label}</strong><small className="table-sub">{o.upgrade ? 'Program upgrade' : o.demo ? 'Demo payment' : 'Full payment'}</small></td><td>{dateLabel(o.paidAt || o.createdAt)}</td><td>{money(o.amount)}</td><td><Badge status={o.status} /></td><td>{['paid', 'refunded', 'refund_pending'].includes(o.status) && <a className="text-link" href={`/api/receipts/${o.id}`} target="_blank" rel="noopener noreferrer">Receipt<Icon name="external" size={14} /></a>}</td></tr>)}</tbody></table></div> : <p className="muted">No payments have been made.</p>}</section><Alert title="Refund policy">No refunds after training begins, subject to applicable law. Read the <Link to="/refund-policy">full refund policy</Link> for the pre-start process and any applicable exceptions.</Alert></>;
}
