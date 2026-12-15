import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePlatform, useAction, dateLabel, dateTimeLabel, localDateTime, fromIST, initials } from '../lib/platform';
import { PROGRAMS, SPECIALIZATIONS, money, programById, specializationById } from '../../shared/catalog';
import { Icon, Button, Badge, Empty, PageHeading, Field, Alert, Modal, Stat, Tabs, Evidence, Files } from '../components/UI';
const userOf = (s, id) => s.users.find(u => u.id === id);
const approved = c => c.status === 'approved';
const pendingReviews = s => [...s.checkins.filter(x => x.status === 'pending').map(x => ({
  ...x,
  type: 'checkin',
  title: `Week ${x.week} check-in`
})), ...s.submissions.filter(x => x.status === 'pending').map(x => ({
  ...x,
  type: 'assessment',
  title: s.assessments.find(a => a.id === x.assessmentId)?.title || 'Assessment'
})), ...s.studentProjects.flatMap(p => p.milestones.filter(x => x.status === 'pending').map(m => ({
  ...m,
  id: p.id,
  milestoneId: m.id,
  userId: p.userId,
  type: 'milestone',
  title: m.title
})))];
const taxFor = o => o.tax || {
  taxable: Math.round(o.amount * 100 / 118),
  gst: o.amount - Math.round(o.amount * 100 / 118)
};
function Person({
  person,
  detail
}) {
  return <span className="person-cell"><span className="avatar">{initials(person?.name)}</span><span><strong>{person?.name || 'Student'}</strong><small>{detail || person?.email}</small></span></span>;
}
function SearchBox({
  value,
  onChange,
  placeholder = 'Search students...'
}) {
  return <div className="search-box"><Icon name="search" size={18} /><input aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} /></div>;
}
export function AdminOverview() {
  const {
    state
  } = usePlatform();
  const queue = pendingReviews(state),
    active = state.enrollments.filter(e => e.status === 'active'),
    paid = state.orders.filter(o => o.status === 'paid'),
    gross = paid.reduce((n, o) => n + o.amount, 0),
    missed = active.filter(e => e.missedWeeks.length > 0);
  const weeks = Array.from({
    length: 12
  }, (_, i) => ({
    week: i + 1,
    approved: state.checkins.filter(c => c.week === i + 1 && c.status === 'approved').length,
    pending: state.checkins.filter(c => c.week === i + 1 && c.status === 'pending').length,
    actionNeeded: state.checkins.filter(c => c.week === i + 1 && ['revision', 'needs_support'].includes(c.status)).length
  }));
  const count = Math.max(1, ...weeks.map(w => w.approved + w.pending + w.actionNeeded));
  const domains = SPECIALIZATIONS.map(s => ({
    ...s,
    count: active.filter(e => e.specialization === s.id).length
  })).filter(s => s.count).sort((a, b) => b.count - a.count);
  return <><PageHeading eyebrow="YOUR ORGANIZATION, AT A GLANCE" title="The work behind the progress." description="A clear view of your students, their work, and what needs your attention." action={<Button to="/admin/reviews" icon="arrow">Open review queue</Button>} /><div className="stats-grid"><Stat label="Active students" value={active.length} detail={`${state.applications.length} applications received`} icon="users" /><Stat label="Submissions to review" value={queue.length} detail="Check-ins, assessments and milestones" icon="file" accent /><Stat label="Need a check-in" value={missed.length} detail="Students with an overdue weekly update" icon="flag" /><Stat label="Captured collections" value={money(gross)} detail="GST included - before provider fees" icon="wallet" /></div><div className="admin-focus-strip"><span className="focus-check"><Icon name="check" size={20} /></span><div><strong>Your next best action: give feedback.</strong><p>{queue.length ? `${queue.length} submissions are waiting for your review. A little direction now makes next week better.` : 'Your review queue is clear. Check upcoming sessions and project allocations next.'}</p></div><Link to="/admin/reviews" className="text-link">Review submissions<Icon name="arrow" size={17} /></Link></div><div className="admin-overview-grid"><section className="panel"><div className="panel-heading"><div><span className="eyebrow">LEARNING, MADE VISIBLE</span><h2>Weekly check-in activity.</h2></div><span className="chart-legend"><i />Approved <i className="pending" />Pending <i className="revision" />Action needed</span></div><div className="bar-chart" role="img" aria-label={weeks.map(w => `Week ${w.week}: ${w.approved} approved, ${w.pending} pending, ${w.actionNeeded} needing action`).join('. ')}><div className="chart-grid-lines"><span /><span /><span /><span /></div>{weeks.map(w => <div className="bar-column" key={w.week}><div className="bar-count">{w.approved + w.pending + w.actionNeeded || ''}</div><div className="bar-track"><div className="bar-approved" style={{
                height: `${w.approved / count * 100}%`
              }} /><div className="bar-pending" style={{
                height: `${w.pending / count * 100}%`
              }} /><div className="bar-revision" style={{
                height: `${w.actionNeeded / count * 100}%`
              }} /></div><span>W{w.week}</span></div>)}</div><div className="panel-bottom"><span>Counts are based on saved submissions.</span><Link to="/admin/reviews">See every check-in<Icon name="arrow" size={14} /></Link></div></section><section className="panel"><div className="panel-heading"><div><span className="eyebrow">FOLLOW THEIR INTERESTS</span><h2>Specialization demand.</h2></div><Icon name="target" size={22} /></div><div className="domain-bars">{domains.slice(0, 5).map(s => <div key={s.id}><div><span>{s.short}</span><strong>{s.count}<small> students</small></strong></div><span className="domain-bar-track"><span style={{
                width: `${s.count / Math.max(...domains.map(d => d.count), 1) * 100}%`
              }} /></span></div>)}</div><Link to="/admin/projects" className="text-link space-top-sm">Manage project capacity<Icon name="arrow" size={15} /></Link></section></div><section className="panel space-top"><div className="panel-heading"><div><span className="eyebrow">THE HUMAN PART OF LEARNING</span><h2>Ready for your review.</h2></div><Link to="/admin/reviews" className="text-link">View all {queue.length}<Icon name="arrow" size={16} /></Link></div>{queue.length ? <div className="table-wrap"><table><thead><tr><th>Student</th><th>Submission</th><th>Specialization</th><th>Status</th><th /></tr></thead><tbody>{queue.slice(0, 5).map((r, i) => {
              const e = state.enrollments.find(e => e.userId === r.userId);
              return <tr key={r.id + ':' + i}><td><Person person={userOf(state, r.userId)} /></td><td><strong>{r.title}</strong><small className="table-sub">{r.type}</small></td><td>{specializationById(e?.specialization)?.short || '-'}</td><td><Badge status={r.blockers ? 'needs_support' : 'pending'}>{r.blockers ? 'Blocker reported' : 'Pending review'}</Badge></td><td><Link to="/admin/reviews" className="text-link">Review<Icon name="arrow" size={15} /></Link></td></tr>;
            })}</tbody></table></div> : <Empty title="All caught up.">No submissions are waiting for review.</Empty>}</section><div className="two-col gap-lg space-top"><section className="panel"><div className="panel-heading"><h2>Needs a little attention.</h2><Icon name="flag" size={21} /></div>{missed.length ? missed.slice(0, 4).map(e => <div className="attention-row" key={e.id}><Person person={userOf(state, e.userId)} detail={`Missing week${e.missedWeeks.length > 1 ? 's' : ''} ${e.missedWeeks.join(', ')}`} /><Badge status="needs_support">Review</Badge></div>) : <p className="muted">No overdue check-ins. Students are keeping up with their weekly updates.</p>}<p className="mini-note">Missing a check-in flags a student for review; it does not cancel enrollment.</p></section><section className="panel"><div className="panel-heading"><h2>Before the next intake.</h2><Icon name="calendar" size={21} /></div><div className="launch-checks"><div><span>Next foundation start</span><strong>{dateLabel(state.settings.nextStartDate)}</strong></div><div><span>Upgrade price</span><strong>{state.settings.upgradePrice ? money(state.settings.upgradePrice) : 'Not published'}</strong></div><div><span>Attendance approach</span><strong>{state.settings.attendanceMode.replaceAll('_', ' ')}</strong></div></div><Link to="/admin/settings" className="text-link">Open organization settings<Icon name="arrow" size={15} /></Link></section></div></>;
}
export function AdminStudents() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [tab, setTab] = useState('students'),
    [query, setQuery] = useState(''),
    [selected, setSelected] = useState(null),
    [cohort, setCohort] = useState(''),
    [note, setNote] = useState('');
  const match = id => {
    const u = userOf(state, id);
    return `${u?.name} ${u?.email}`.toLowerCase().includes(query.toLowerCase());
  };
  function view(id) {
    setSelected(id);
    setCohort(state.enrollments.find(e => e.userId === id)?.cohortId || '');
    setNote(state.adminNotes?.find(n => n.userId === id)?.note || '');
  }
  const student = selected ? userOf(state, selected) : null,
    e = state.enrollments.find(x => x.userId === selected),
    a = state.applications.find(x => x.userId === selected);
  return <><PageHeading eyebrow="KNOW THE PEOPLE BEHIND THE NUMBERS" title="Your students & admissions." description="One record for their application, enrollment, work and feedback." action={state.settings.exportsEnabled ? <Button href="/api/admin/exports/students.csv" variant="secondary" icon="download">Export students</Button> : <Button to="/admin/settings" variant="secondary" icon="settings">Export settings</Button>} /><div className="toolbar"><Tabs value={tab} onChange={setTab} items={[{
        id: 'students',
        label: 'Enrolled students',
        count: state.enrollments.length
      }, {
        id: 'applications',
        label: 'Applications',
        count: state.applications.length
      }, {
        id: 'upgrades',
        label: 'Upgrade requests',
        count: state.upgradeRequests.length
      }]} /><SearchBox value={query} onChange={setQuery} /></div><section className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Student</th><th>Program / interest</th><th>{tab === 'applications' ? 'Application date' : 'Progress'}</th><th>Status</th><th /></tr></thead><tbody>{(tab === 'students' ? state.enrollments : tab === 'applications' ? state.applications : state.upgradeRequests).filter(x => match(x.userId)).map(row => {
              const en = state.enrollments.find(e => e.userId === row.userId);
              const app = state.applications.find(a => a.userId === row.userId);
              return <tr key={row.id}><td><Person person={userOf(state, row.userId)} /></td><td><strong>{programById(en?.program || app?.program)?.label}</strong><small className="table-sub">{specializationById(en?.specialization || app?.preference)?.name}</small></td><td>{tab === 'applications' ? dateLabel(row.createdAt) : en?.week ? `Week ${Math.min(en.week, programById(en.program).weeks)} / ${programById(en.program).weeks}` : 'Not started'}{en?.missedWeeks.length > 0 && <small className="table-sub warning-text">{en.missedWeeks.length} missing check-in(s)</small>}</td><td><Badge status={tab === 'upgrades' ? 'pending' : en?.status || 'neutral'}>{tab === 'upgrades' ? 'Upgrade requested' : en?.status || 'Awaiting payment'}</Badge></td><td><button className="text-link" onClick={() => view(row.userId)}>View profile<Icon name="arrow" size={15} /></button></td></tr>;
            })}</tbody></table></div>{!(tab === 'students' ? state.enrollments : tab === 'applications' ? state.applications : state.upgradeRequests).length && <Empty title="No records yet.">New applications and enrollments will appear here.</Empty>}</section>{selected && student && <Modal title="Student profile" onClose={() => setSelected(null)} wide><div className="student-profile-header"><Person person={student} />{e && <Badge status={e.status} />}</div><dl className="details-list"><div><dt>College / degree</dt><dd>{a?.college || 'Not provided'} / {a?.degree || 'Not provided'}</dd></div><div><dt>City / state</dt><dd>{[a?.city, a?.state].filter(Boolean).join(', ') || 'Not provided'}</dd></div><div><dt>Phone</dt><dd>{a?.phone || 'Not provided'}</dd></div><div><dt>Graduation / experience</dt><dd>{a?.graduation || '-'} / {a?.experience || '-'}</dd></div><div><dt>First-choice specialization</dt><dd>{specializationById(e?.specialization || a?.preference)?.name}</dd></div><div><dt>Second interest</dt><dd>{specializationById(a?.secondPreference)?.name || 'None specified'}</dd></div><div><dt>Availability</dt><dd>{a?.availability || 'Not provided'}</dd></div><div><dt>Career goals</dt><dd className="preserve">{a?.goals || 'Not provided'}</dd></div></dl>{e && <form onSubmit={ev => {
        ev.preventDefault();
        run(() => mutate(`/api/admin/students/${selected}`, {
          cohortId: cohort || undefined,
          note
        }, 'PUT'), 'Student record saved.');
      }}><div className="form-grid"><Field label="Assigned cohort"><select value={cohort} onChange={ev => setCohort(ev.target.value)}><option value="">Not assigned</option>{state.cohorts.map(c => <option key={c.id} value={c.id}>{c.name} - {dateLabel(c.startDate)}</option>)}</select></Field><Field label="Start date"><input disabled value={e.startDate || 'Not scheduled'} /></Field></div><Field label="Private administrative note" hint="Never shown in the student's dashboard."><textarea rows={3} value={note} onChange={ev => setNote(ev.target.value)} /></Field><div className="row-between"><Button type="submit" loading={busy}>Save student record</Button>{['active', 'paused'].includes(e.status) && <Button type="button" variant="secondary" disabled={busy} onClick={() => run(() => mutate(`/api/admin/students/${selected}`, {
            status: e.status === 'active' ? 'paused' : 'active'
          }, 'PUT'), 'Enrollment status updated.')}>{e.status === 'active' ? 'Pause access' : 'Resume access'}</Button>}</div></form>}<h3 className="space-top">Weekly check-in history</h3><div className="profile-checkins">{state.checkins.filter(c => c.userId === selected).sort((a, b) => a.week - b.week).map(c => <div key={c.id}><span>Week {c.week}</span><Badge status={c.status} /><span>{c.hours} h</span><span>{typeof c.score === 'number' ? `${c.score}/100` : 'Not scored'}</span></div>)}</div><h3 className="space-top">Assessment scores</h3>{state.submissions.filter(s => s.userId === selected).map(s => <div className="row-between padded-row" key={s.id}><span>{state.assessments.find(a => a.id === s.assessmentId)?.title}</span><strong>{typeof s.score === 'number' ? `${s.score}/100` : 'Awaiting review'}</strong></div>)}<h3 className="space-top">Payments & communication</h3>{state.orders.filter(o => o.userId === selected).map(o => <div className="row-between padded-row" key={o.id}><span>{money(o.amount)} &middot; {dateLabel(o.createdAt)}</span><Badge status={o.status} /></div>)}{state.outbox.filter(o => o.userId === selected).slice(0, 5).map(o => <div className="row-between padded-row" key={o.id}><span>{o.subject}</span><Badge status={o.status} /></div>)}<div className="space-top"><Button to="/admin/reviews" variant="secondary" icon="arrow">Open the review queue</Button></div></Modal>}</>;
}
export function AdminReviews() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [filter, setFilter] = useState('all'),
    [history, setHistory] = useState(false),
    [selected, setSelected] = useState(null),
    [feedback, setFeedback] = useState(''),
    [status, setStatus] = useState('approved'),
    [score, setScore] = useState('');
  const queue = pendingReviews(state);
  const past = [...state.checkins.filter(x => !['draft', 'pending'].includes(x.status)).map(x => ({
    ...x,
    type: 'checkin',
    title: `Week ${x.week} check-in`
  })), ...state.submissions.filter(x => x.status !== 'pending').map(x => ({
    ...x,
    type: 'assessment',
    title: state.assessments.find(a => a.id === x.assessmentId)?.title || 'Assessment'
  }))];
  const list = (history ? past : queue).filter(r => filter === 'all' || r.type === filter);
  function open(r) {
    setSelected(r);
    setFeedback(r.feedback || '');
    setStatus(r.status === 'pending' ? 'approved' : r.status);
    setScore(r.score ?? '');
  }
  async function review(ev) {
    ev.preventDefault();
    const r = await run(() => mutate('/api/admin/reviews', {
      type: selected.type,
      id: selected.id,
      milestoneId: selected.milestoneId,
      status,
      feedback,
      score: score === '' ? null : Number(score)
    }), 'Review saved. Feedback has been queued for the student.');
    if (r) setSelected(null);
  }
  return <><PageHeading eyebrow="YOUR FEEDBACK IS PART OF THE PRODUCT" title="Give their next step a direction." description="Review every check-in, assessment and project milestone in one focused queue." action={<button className="btn btn-secondary" onClick={() => setHistory(!history)}><Icon name="clock" size={17} />{history ? 'Show pending reviews' : 'Review history'}</button>} /><div className="toolbar"><Tabs value={filter} onChange={setFilter} items={[{
        id: 'all',
        label: 'All submissions',
        count: history ? past.length : queue.length
      }, {
        id: 'checkin',
        label: 'Weekly check-ins'
      }, {
        id: 'assessment',
        label: 'Assessments'
      }, {
        id: 'milestone',
        label: 'Project milestones'
      }]} /><span className="muted">{history ? 'Previously reviewed' : 'Awaiting a human review'}</span></div><div className="review-list">{list.map((r, i) => <article className="review-card" key={`${r.id}:${r.milestoneId || i}`}><div className="review-card-head"><Person person={userOf(state, r.userId)} detail={`${r.type === 'checkin' ? `Week ${r.week}` : r.type} - ${dateLabel(r.submittedAt)}`} /><Badge status={r.blockers ? 'needs_support' : r.status}>{r.blockers ? 'Support requested' : r.status.replaceAll('_', ' ')}</Badge></div><h3>{r.title}</h3><p className="clamp-2">{r.completed || r.response}</p><div className="review-card-bottom"><span>{r.type === 'checkin' ? `${r.hours} hours logged` : typeof r.score === 'number' ? `Score: ${r.score}/100` : 'Manual assessment'}{r.late ? ' - Submitted late' : ''}</span><Button variant="secondary" onClick={() => open(r)} icon="arrow">Review submission</Button></div></article>)}</div>{!list.length && <Empty icon="check" title={history ? 'No review history in this view.' : 'Your queue is clear.'}>New submissions will appear here when students send their work.</Empty>}{selected && <Modal title={selected.title} onClose={() => setSelected(null)} wide><div className="review-modal-header"><Person person={userOf(state, selected.userId)} /><Badge status={selected.status} /></div><Evidence record={selected} />{selected.history?.length > 0 && <details className="revision-history"><summary>Previous versions ({selected.history.length})</summary>{selected.history.map((v, i) => <div className="version-block" key={i}><strong>Version {i + 1} &middot; {dateLabel(v.submittedAt)}</strong><p className="preserve">{v.completed || v.response}</p>{v.feedback && <p>Feedback: {v.feedback}</p>}</div>)}</details>}<form className="review-form" onSubmit={review}><h3>Your review</h3><div className="form-grid"><Field label="Review outcome"><select value={status} onChange={e => setStatus(e.target.value)}><option value="approved">Approve</option><option value="revision">Request a revision</option><option value="needs_support">Needs support</option></select></Field>{selected.type !== 'milestone' && <Field label={selected.type === 'assessment' ? 'Score out of 100 *' : 'Score out of 100 (optional)'}><input type="number" min={0} max={100} required={selected.type === 'assessment' && status === 'approved'} value={score} onChange={e => setScore(e.target.value)} /></Field>}</div><Field label="Feedback" hint="Students see your feedback and all scores."><textarea rows={4} required={status !== 'approved'} minLength={status !== 'approved' ? 5 : undefined} value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="What went well? What should they work on next?" /></Field><div className="form-navigation"><span className="muted">Saved to the student record and audit log.</span><Button type="submit" loading={busy} icon="check">Save review</Button></div></form></Modal>}</>;
}
function schemas(state) {
  const cohortOptions = [['', 'All eligible students'], ...state.cohorts.map(c => [c.id, c.name])],
    specs = [['', 'All specializations'], ...SPECIALIZATIONS.map(s => [s.id, s.name])],
    phase = [['foundation', 'Foundation'], ['project', 'Project']];
  return {
    cohorts: {
      label: 'cohort',
      defaults: {
        name: '',
        startDate: state.settings.nextStartDate || '',
        mentor: '',
        description: ''
      },
      fields: [['name', 'Cohort name', 'text', true], ['startDate', 'Start date (IST)', 'date', true], ['mentor', 'Trainer / mentor', 'text'], ['description', 'Cohort notes', 'textarea']]
    },
    sessions: {
      label: 'live session',
      defaults: {
        title: '',
        cohortId: '',
        startsAt: '',
        minutes: 150,
        host: '',
        url: '',
        notes: '',
        phase: 'foundation'
      },
      fields: [['title', 'Session title', 'text', true], ['cohortId', 'Cohort', 'select', false, cohortOptions], ['phase', 'Phase', 'select', true, phase], ['startsAt', 'Start date & time (IST)', 'datetime-local', true], ['minutes', 'Duration in minutes (30-240)', 'number', true], ['host', 'Trainer / host', 'text'], ['url', 'Meeting link (optional)', 'url'], ['notes', 'Session notes', 'textarea']]
    },
    resources: {
      label: 'resource',
      defaults: {
        title: '',
        phase: 'foundation',
        week: 1,
        type: 'Guide',
        url: '',
        content: ''
      },
      fields: [['title', 'Resource title', 'text', true], ['phase', 'Phase', 'select', true, phase], ['week', 'Unlock at week (1-12)', 'number', true], ['type', 'Resource type', 'text', true], ['url', 'Resource link (optional)', 'url'], ['content', 'Reading / instructions', 'textarea']]
    },
    announcements: {
      label: 'announcement',
      defaults: {
        title: '',
        body: ''
      },
      fields: [['title', 'Announcement title', 'text', true], ['body', 'Message', 'textarea', true]]
    },
    assessments: {
      label: 'assessment',
      defaults: {
        title: '',
        kind: 'assignment',
        phase: 'foundation',
        week: 1,
        required: true,
        specialization: '',
        instructions: ''
      },
      fields: [['title', 'Assessment title', 'text', true], ['kind', 'Assessment type', 'select', true, [['assignment', 'Assignment'], ['exam', 'Exam'], ['defense', 'Project defense']]], ['phase', 'Phase', 'select', true, phase], ['week', 'Opens at week (1-12)', 'number', true], ['specialization', 'Specialization', 'select', false, specs], ['required', 'Required for completion', 'checkbox'], ['instructions', 'Instructions and evaluation expectations', 'textarea', true]]
    },
    projectTemplates: {
      label: 'project',
      defaults: {
        title: '',
        specialization: 'grc',
        type: 'simulated',
        format: 'individual',
        brief: '',
        scope: '',
        deliverables: '',
        mentor: '',
        milestones: 'Define scope and plan\nGather evidence\nAnalyze findings\nFinal report and defense',
        clientAuthorizationConfirmed: false,
        portfolioRules: ''
      },
      fields: [['title', 'Project title', 'text', true], ['specialization', 'Specialization', 'select', true, specs.slice(1)], ['type', 'Project type', 'select', true, [['simulated', 'Simulated'], ['internal', 'Internal'], ['client', 'Client-based']]], ['format', 'Work format', 'select', true, [['individual', 'Individual'], ['team', 'Team']]], ['mentor', 'Founder / external mentor', 'text', true], ['brief', 'Project brief', 'textarea', true], ['scope', 'Authorized scope and boundaries', 'textarea', true], ['deliverables', 'Required deliverables', 'textarea', true], ['milestones', 'Milestones - one per line, up to eight', 'textarea', true], ['portfolioRules', 'Ownership, confidentiality and portfolio rules', 'textarea'], ['clientAuthorizationConfirmed', 'Client authorization and ownership agreements are documented', 'checkbox']]
    }
  };
}
function RecordEditor({
  collection,
  record,
  onClose
}) {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction(),
    schema = schemas(state)[collection];
  const [form, setForm] = useState(() => ({
    ...schema.defaults,
    ...record,
    ...(record?.startsAt ? {
      startsAt: localDateTime(record.startsAt)
    } : {}),
    ...(Array.isArray(record?.milestones) ? {
      milestones: record.milestones.join('\n')
    } : {})
  }));
  async function save(ev) {
    ev.preventDefault();
    const payload = {
      ...form
    };
    if (collection === 'sessions') payload.startsAt = fromIST(form.startsAt);
    if (collection === 'projectTemplates') payload.milestones = form.milestones.split('\n').map(x => x.trim()).filter(Boolean);
    const r = await run(() => mutate(`/api/admin/records/${collection}`, payload, 'PUT'), `${schema.label[0].toUpperCase() + schema.label.slice(1)} saved.`);
    if (r) onClose();
  }
  return <Modal title={`${record ? 'Edit' : 'Create'} ${schema.label}`} onClose={onClose} wide><form onSubmit={save}><div className="form-grid">{schema.fields.map(([key, label, type, required, options]) => type === 'checkbox' ? <label className="checkbox-field span-2" key={key}><input type="checkbox" checked={Boolean(form[key])} onChange={e => setForm({
            ...form,
            [key]: e.target.checked
          })} /><span>{label}</span></label> : <Field key={key} label={label + (required ? ' *' : '')} className={type === 'textarea' ? 'span-2' : ''}>{type === 'select' ? <select required={required} value={form[key]} onChange={e => setForm({
            ...form,
            [key]: e.target.value
          })}>{options.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select> : type === 'textarea' ? <textarea rows={key === 'instructions' || key === 'brief' ? 5 : 3} required={required} value={form[key]} onChange={e => setForm({
            ...form,
            [key]: e.target.value
          })} /> : <input type={type} required={required} value={form[key]} onChange={e => setForm({
            ...form,
            [key]: e.target.value
          })} />}</Field>)}</div>{collection === 'sessions' && <p className="muted">Session times are interpreted in India Standard Time, regardless of your browser timezone.</p>}{collection === 'projectTemplates' && <Alert>Client projects cannot be assigned without recorded authorization and portfolio rules. Student ownership does not permit disclosure of confidential client material.</Alert>}<div className="form-navigation"><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" loading={busy} icon="check">Save {schema.label}</Button></div></form></Modal>;
}
export function AdminLearning() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      run
    } = useAction();
  const [tab, setTab] = useState('sessions'),
    [editing, setEditing] = useState(null),
    [sessionId, setSessionId] = useState(state.sessions[0]?.id || '');
  const session = state.sessions.find(s => s.id === sessionId);
  return <><PageHeading eyebrow="MAKE THE NEXT STEP CLEAR" title="Build their learning experience." description="Publish cohorts, live sessions, resources and announcements from one place." action={tab !== 'attendance' && <Button onClick={() => setEditing({
      collection: tab,
      record: null
    })} icon="plus">Add {schemas(state)[tab].label}</Button>} /><Tabs value={tab} onChange={setTab} items={[{
      id: 'sessions',
      label: 'Live sessions'
    }, {
      id: 'resources',
      label: 'Resources'
    }, {
      id: 'cohorts',
      label: 'Cohorts'
    }, {
      id: 'announcements',
      label: 'Announcements'
    }, {
      id: 'attendance',
      label: 'Attendance'
    }]} />{tab === 'sessions' && <div className="panel space-top-sm">{state.sessions.map(s => <div className="resource-row" key={s.id}><span className="resource-icon"><Icon name="video" /></span><div><h3>{s.title}</h3><p>{dateTimeLabel(s.startsAt)} &middot; {s.minutes} minutes</p><small>{s.host} &middot; {state.cohorts.find(c => c.id === s.cohortId)?.name || 'All eligible students'}</small></div><Badge status={s.url ? 'active' : 'neutral'}>{s.url ? 'Link published' : 'Needs meeting link'}</Badge><Button variant="secondary" onClick={() => setEditing({
          collection: tab,
          record: s
        })} icon="edit">Edit</Button></div>)}{!state.sessions.length && <Empty icon="calendar" title="Plan the first live session.">Add the time, trainer and meeting link.</Empty>}</div>}{tab === 'resources' && <div className="resource-grid space-top-sm">{state.resources.map(r => <article className="panel resource-card" key={r.id}><span className="resource-icon"><Icon name="book" /></span><Badge status="neutral">Week {r.week} &middot; {r.phase}</Badge><h3>{r.title}</h3><p className="clamp-2">{r.content}</p><Button variant="secondary" onClick={() => setEditing({
          collection: tab,
          record: r
        })} icon="edit">Edit resource</Button></article>)}</div>}{tab === 'cohorts' && <><Alert title="Rolling admissions, complete foundations">Enrollment is always open when enabled, but each student needs a scheduled start. Set the next intake date in Settings and create a matching cohort here.</Alert><div className="resource-grid">{state.cohorts.map(c => <article className="panel resource-card" key={c.id}><Badge status="active">{state.enrollments.filter(e => e.cohortId === c.id).length} enrolled</Badge><h3>{c.name}</h3><p>Starts {dateLabel(c.startDate)}</p><p>{c.description}</p><small>{c.mentor}</small><Button variant="secondary" onClick={() => setEditing({
            collection: tab,
            record: c
          })} icon="edit">Edit cohort</Button></article>)}</div></>}{tab === 'announcements' && <div className="stack space-top-sm">{state.announcements.map(a => <article className="panel" key={a.id}><div className="panel-heading"><h3>{a.title}</h3><Button variant="secondary" onClick={() => setEditing({
            collection: tab,
            record: a
          })} icon="edit">Edit</Button></div><p className="preserve">{a.body}</p><small>{dateLabel(a.createdAt)}</small></article>)}</div>}{tab === 'attendance' && (state.settings.attendanceMode !== 'manual' ? <Empty icon="calendar" title="Attendance tracking is not enabled." action={<Button to="/admin/settings" variant="secondary">Open settings</Button>}>Choose manual tracking in Settings when you have decided how attendance should work.</Empty> : <section className="panel space-top-sm"><Field label="Choose a session"><select value={sessionId} onChange={e => setSessionId(e.target.value)}><option value="">Choose a session</option>{state.sessions.map(s => <option key={s.id} value={s.id}>{s.title} - {dateLabel(s.startsAt)}</option>)}</select></Field><div className="table-wrap"><table><thead><tr><th>Student</th><th>Attendance</th></tr></thead><tbody>{session && state.enrollments.filter(e => !session.cohortId || e.cohortId === session.cohortId).map(e => <tr key={e.id}><td><Person person={userOf(state, e.userId)} /></td><td><select aria-label={`Attendance for ${userOf(state, e.userId)?.name}`} value={state.attendance.find(a => a.userId === e.userId && a.sessionId === sessionId)?.status || ''} onChange={ev => {
                  if (ev.target.value) run(() => mutate('/api/admin/attendance', {
                    userId: e.userId,
                    sessionId,
                    status: ev.target.value
                  }), 'Attendance saved.');
                }}><option value="">Not recorded</option><option value="present">Present</option><option value="absent">Absent</option><option value="excused">Excused</option></select></td></tr>)}</tbody></table></div></section>)}{editing && <RecordEditor {...editing} onClose={() => setEditing(null)} />}</>;
}
export function AdminProjects() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [tab, setTab] = useState('library'),
    [editing, setEditing] = useState(null),
    [allocation, setAllocation] = useState(null),
    [templateId, setTemplateId] = useState(''),
    [team, setTeam] = useState(''),
    [view, setView] = useState(null);
  const students = state.enrollments.filter(e => e.program === 'project');
  function allocate(e) {
    setAllocation(e);
    setTemplateId(state.projectTemplates.find(t => t.specialization === e.specialization)?.id || '');
    setTeam('');
  }
  async function assign(ev) {
    ev.preventDefault();
    const r = await run(() => mutate('/api/admin/projects/assign', {
      userId: allocation.userId,
      templateId,
      teamLabel: team
    }), 'Project assigned. The student can view their brief.');
    if (r) setAllocation(null);
  }
  return <><PageHeading eyebrow="A PURPOSEFUL PROJECT FOR EVERY DIRECTION" title="From specialization to deliverable." description="Reusable briefs, clear authorization, and milestones you can actually review." action={<Button icon="plus" onClick={() => setEditing({
      collection: 'projectTemplates',
      record: null
    })}>Create project</Button>} /><Tabs value={tab} onChange={setTab} items={[{
      id: 'library',
      label: 'Project library',
      count: state.projectTemplates.length
    }, {
      id: 'allocations',
      label: 'Student allocations',
      count: state.studentProjects.length
    }]} />{tab === 'library' ? <div className="project-library-grid space-top-sm">{state.projectTemplates.map(p => <article className="panel project-template" key={p.id}><div className="row-between"><span className="spec-icon"><Icon name={specializationById(p.specialization)?.icon} /></span><Badge status="neutral">{p.type}</Badge></div><span className="eyebrow">{specializationById(p.specialization)?.short}</span><h3>{p.title}</h3><p className="clamp-3">{p.brief}</p><div className="project-template-meta"><span>{p.format}</span><span>{p.milestones.length} milestones</span></div><button className="text-link" onClick={() => setEditing({
          collection: 'projectTemplates',
          record: p
        })}>Edit brief &amp; milestones<Icon name="arrow" size={15} /></button></article>)}</div> : <section className="panel table-panel space-top-sm"><div className="table-wrap"><table><thead><tr><th>Student</th><th>First preference</th><th>Project</th><th>Milestones</th><th /></tr></thead><tbody>{students.map(e => {
              const p = state.studentProjects.find(p => p.userId === e.userId);
              return <tr key={e.id}><td><Person person={userOf(state, e.userId)} detail={`Week ${e.week}`} /></td><td>{specializationById(e.specialization)?.short}</td><td>{p?.title || 'Awaiting allocation'}</td><td>{p ? `${p.milestones.filter(approved).length} / ${p.milestones.length}` : '-'}</td><td><Button variant="secondary" disabled={!p && (e.week < 5 || e.status !== 'active')} onClick={() => p ? setView(p) : allocate(e)}>{p ? 'View project' : e.week < 5 ? 'Foundation phase' : 'Assign project'}</Button></td></tr>;
            })}</tbody></table></div></section>}<Alert title="First preference stays first">Only projects matching the student's first-choice specialization can be allocated. If a suitable mentor or project is not available, keep the allocation pending rather than silently moving the student to another track.</Alert>{editing && <RecordEditor {...editing} onClose={() => setEditing(null)} />}{allocation && <Modal title={`Assign a project to ${userOf(state, allocation.userId)?.name}`} onClose={() => setAllocation(null)}><form onSubmit={assign}><Field label="Project - matching first preference only"><select required value={templateId} onChange={e => setTemplateId(e.target.value)}><option value="">Choose a project</option>{state.projectTemplates.filter(t => t.specialization === allocation.specialization).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></Field><Field label="Team reference (for team projects)" hint="Students keep individual dashboards and submissions. There is no internal chat."><input value={team} onChange={e => setTeam(e.target.value)} placeholder="e.g. SOC team 02" /></Field><Button loading={busy} type="submit" icon="arrow">Assign project</Button></form></Modal>}{view && <Modal title={view.title} onClose={() => setView(null)} wide><p>{view.brief}</p><h3>Authorized scope</h3><p>{view.scope}</p><h3>Mentor</h3><p>{view.mentor}</p>{view.teamLabel && <p>Team reference: {view.teamLabel}</p>}<h3>Student milestones</h3>{view.milestones.map(m => <div className="version-block" key={m.id}><div className="row-between"><strong>{m.title}</strong><Badge status={m.status} /></div>{m.response && <Evidence record={m} />}</div>)}<Button to="/admin/reviews" variant="secondary">Review submitted milestones</Button></Modal>}</>;
}
export function AdminAssessments() {
  const {
    state
  } = usePlatform();
  const [editing, setEditing] = useState(null);
  return <><PageHeading eyebrow="EVALUATE WHAT THEY CAN EXPLAIN" title="Assessments with a clear purpose." description="Create assignments, exams and project defense requirements. Scores and feedback remain visible to students." action={<Button icon="plus" onClick={() => setEditing({
      collection: 'assessments',
      record: null
    })}>Create assessment</Button>} /><section className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Assessment</th><th>Type</th><th>Opens</th><th>Completion rule</th><th>Submissions</th><th /></tr></thead><tbody>{state.assessments.map(a => <tr key={a.id}><td><strong>{a.title}</strong><small className="table-sub">{a.phase} / {a.specialization ? specializationById(a.specialization)?.short : 'All tracks'}</small></td><td><Badge status="neutral">{a.kind}</Badge></td><td>Week {a.week}</td><td>{a.required ? 'Required' : 'Optional'}</td><td>{state.submissions.filter(s => s.assessmentId === a.id).length}</td><td><Button variant="secondary" onClick={() => setEditing({
                  collection: 'assessments',
                  record: a
                })} icon="edit">Edit</Button></td></tr>)}</tbody></table></div>{!state.assessments.length && <Empty icon="file" title="Set the first assessment.">Add instructions, opening week and completion requirements.</Empty>}</section><Alert title="Manual evaluation, not automated proctoring">Exams accept written responses and evidence. A project defense can include a live presentation plus a submitted summary. Grade the submission in your review queue.</Alert>{editing && <RecordEditor {...editing} onClose={() => setEditing(null)} />}</>;
}
export function AdminPayments() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [filter, setFilter] = useState('all'),
    [refund, setRefund] = useState(null),
    [reason, setReason] = useState(''),
    [exception, setException] = useState(false);
  const paid = state.orders.filter(o => o.status === 'paid'),
    gross = paid.reduce((n, o) => n + o.amount, 0),
    gst = paid.reduce((n, o) => n + taxFor(o).gst, 0);
  async function confirmRefund(ev) {
    ev.preventDefault();
    const r = await run(() => mutate(`/api/admin/refunds/${refund.id}`, {
      reason,
      policyException: exception
    }), 'Refund request recorded. Live refunds are finalized by the provider webhook.');
    if (r) setRefund(null);
  }
  return <><PageHeading eyebrow="THE NUMBERS, WITHOUT THE GUESSWORK" title="Payments & collections." description="Track verified payments separately from revenue excluding GST. Never activate enrollment from a browser callback alone." action={state.settings.exportsEnabled && <Button href="/api/admin/exports/finance.csv" variant="secondary" icon="download">Export financial data</Button>} /><div className="stats-grid three"><Stat label="Captured collections" value={money(gross)} detail="GST inclusive, excluding refunded orders" icon="wallet" /><Stat label="Included GST component" value={money(gst, 2)} detail="18% assumption - validate with your accountant" icon="file" /><Stat label="Value excluding GST" value={money(gross - gst, 2)} detail="Before payment fees and operating costs" icon="chart" /></div>{state.paymentExceptions.length > 0 && <Alert type="warning" title="Payment reconciliation needs attention.">{state.paymentExceptions.length} additional captured order(s) need manual investigation. Do not count them as a second enrollment.</Alert>}<div className="toolbar"><Tabs value={filter} onChange={setFilter} items={[{
        id: 'all',
        label: 'All transactions'
      }, {
        id: 'paid',
        label: 'Paid'
      }, {
        id: 'created',
        label: 'Awaiting payment'
      }, {
        id: 'refunded',
        label: 'Refunded'
      }]} /><span className="muted">Prices: {money(400000)} / {money(800000)}, GST included</span></div><section className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Student / order</th><th>Program</th><th>Total paid</th><th>GST included</th><th>Status</th><th>Actions</th></tr></thead><tbody>{state.orders.filter(o => filter === 'all' || o.status === filter).map(o => <tr key={o.id}><td><strong>{userOf(state, o.userId)?.name}</strong><small className="table-sub mono">{o.id.slice(0, 22)}{o.id.length > 22 ? '...' : ''}</small></td><td>{programById(o.program)?.label}<small className="table-sub">{o.upgrade ? 'Upgrade' : o.demo ? 'Demo transaction' : dateLabel(o.createdAt)}</small></td><td><strong>{money(o.amount)}</strong></td><td>{money(taxFor(o).gst, 2)}</td><td><Badge status={o.status} /></td><td><div className="row action-links">{['paid', 'refunded', 'refund_pending'].includes(o.status) && <a href={`/api/receipts/${o.id}`} target="_blank" rel="noopener noreferrer" className="text-link">Receipt<Icon name="external" size={13} /></a>}{o.status === 'paid' && <button className="text-btn danger-text" onClick={() => {
                    setRefund(o);
                    setReason('');
                    setException(false);
                  }}>Refund</button>}</div></td></tr>)}</tbody></table></div></section><Alert title="Receipts are not statutory GST invoices.">This platform provides payment receipts and an inclusive-tax breakdown. Issue compliant GST invoices through your accounting workflow with the correct place of supply and CGST/SGST or IGST split. Provider fees are not yet reconciled here.</Alert>{refund && <Modal title="Review a full refund" onClose={() => setRefund(null)}><form onSubmit={confirmRefund}><Alert type="warning" title={`${money(refund.amount)} - ${userOf(state, refund.userId)?.name}`}>{refund.demo ? 'This is a demo: no money will move.' : 'This action requests a real full refund through Razorpay. Confirm the student, amount and policy before proceeding.'}</Alert><Field label="Reason for this refund *"><textarea required minLength={10} rows={4} value={reason} onChange={e => setReason(e.target.value)} /></Field><label className="checkbox-field"><input type="checkbox" checked={exception} onChange={e => setException(e.target.checked)} /><span>Where training has already begun, I confirm this is an authorized policy or legal exception to the no-refund rule.</span></label><Button type="submit" variant="danger" loading={busy}>Confirm full refund request</Button></form></Modal>}</>;
}
export function AdminCertificates() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [studentId, setStudentId] = useState('student-demo'),
    [type, setType] = useState('training'),
    [revoke, setRevoke] = useState(null),
    [reason, setReason] = useState('');
  const eligible = state.eligibility.find(e => e.userId === studentId)?.[type];
  async function issue(ev) {
    ev.preventDefault();
    await run(() => mutate('/api/admin/certificates', {
      userId: studentId,
      type
    }), 'Certificate issued with a unique ID and verification QR code.');
  }
  return <><PageHeading eyebrow="RECOGNITION WITH REQUIREMENTS" title="Issue something they have earned." description="Completion checks are enforced on the server. Every issued certificate has a public verification record." /><div className="certificate-admin-layout"><section className="panel"><span className="eyebrow">ISSUE A CERTIFICATE</span><h2>Start with eligibility.</h2><form onSubmit={issue}><Field label="Student"><select required value={studentId} onChange={e => setStudentId(e.target.value)}><option value="">Choose a student</option>{state.enrollments.map(e => <option value={e.userId} key={e.userId}>{userOf(state, e.userId)?.name}</option>)}</select></Field><Field label="Certificate type"><select value={type} onChange={e => setType(e.target.value)}><option value="training">Training completion</option><option value="project">Project completion</option></select></Field>{eligible && <><Badge status={eligible.eligible ? 'approved' : 'neutral'}>{eligible.eligible ? 'All requirements satisfied' : 'Requirements outstanding'}</Badge>{eligible.reasons.length > 0 ? <ul className="requirements-list">{eligible.reasons.map(r => <li key={r}><Icon name="clock" size={15} />{r}</li>)}</ul> : <p>The learning period, required check-ins, assessments and applicable project milestones are complete.</p>}</>}<Button type="submit" loading={busy} disabled={!eligible?.eligible} icon="award">Issue certificate</Button></form></section><section className="panel"><span className="eyebrow">VERIFICATION BY DESIGN</span><h2>Clear proof. Minimal disclosure.</h2><div className="certificate-security-note"><Icon name="shield" size={42} /><div><h3>Unique ID + QR code</h3><p>Each record exposes only the holder name, certificate type, program, issue date and status. Contact details and assessment scores remain private.</p></div></div><Alert>Revoked certificates remain verifiable as revoked. They are never silently removed from the public registry.</Alert><Link to="/verify" target="_blank" className="text-link">Open public verification<Icon name="external" size={15} /></Link></section></div><section className="panel space-top"><div className="panel-heading"><h2>Issued certificates</h2><span className="muted">{state.certificates.length} records</span></div>{state.certificates.length ? <div className="table-wrap"><table><thead><tr><th>Holder</th><th>Certificate</th><th>Issued</th><th>Status</th><th /></tr></thead><tbody>{state.certificates.map(c => <tr key={c.id}><td><strong>{c.name}</strong><small className="table-sub mono">{c.id}</small></td><td>{c.type} completion{c.demo && <small className="table-sub">Demo credential</small>}</td><td>{dateLabel(c.issuedAt)}</td><td><Badge status={c.status === 'valid' ? 'approved' : 'revoked'}>{c.status}</Badge></td><td><div className="row action-links"><Link to={`/verify/${c.id}`} target="_blank" className="text-link">Verify<Icon name="external" size={13} /></Link>{c.status === 'valid' && <button className="text-btn danger-text" onClick={() => {
                    setRevoke(c);
                    setReason('');
                  }}>Revoke</button>}</div></td></tr>)}</tbody></table></div> : <Empty icon="award" title="No certificates issued yet.">A certificate can only be issued when all configured requirements are met.</Empty>}</section>{revoke && <Modal title="Revoke certificate" onClose={() => setRevoke(null)}><form onSubmit={async ev => {
        ev.preventDefault();
        const r = await run(() => mutate(`/api/admin/certificates/${revoke.id}/revoke`, {
          reason
        }), 'Certificate revoked.');
        if (r) setRevoke(null);
      }}><Alert type="warning">The public record for {revoke.name} will immediately show a revoked status. The reason stays in your administrative record.</Alert><Field label="Reason for revocation *"><textarea required minLength={5} rows={4} value={reason} onChange={e => setReason(e.target.value)} /></Field><Button type="submit" variant="danger" loading={busy}>Confirm revocation</Button></form></Modal>}</>;
}
export function AdminCommunications() {
  const {
      state,
      mutate,
      notify
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [id, setId] = useState('welcome'),
    [form, setForm] = useState(state.templates.find(t => t.id === 'welcome') || state.templates[0]),
    [send, setSend] = useState(false),
    [audience, setAudience] = useState('active'),
    [recipient, setRecipient] = useState(''),
    [schedule, setSchedule] = useState(''),
    [preview, setPreview] = useState(false);
  useEffect(() => {
    setForm(state.templates.find(t => t.id === id));
  }, [id]);
  const template = state.templates.find(t => t.id === id);
  async function save(ev) {
    ev.preventDefault();
    await run(() => mutate(`/api/admin/templates/${id}`, form, 'PUT'), 'Email template saved.');
  }
  async function queue(ev) {
    ev.preventDefault();
    const r = await run(() => mutate('/api/admin/emails', {
      templateId: id,
      audience,
      userId: recipient,
      scheduledAt: schedule ? fromIST(schedule) : undefined
    }));
    if (r) {
      setSend(false);
      const text = r.demo ? `${r.count} preview email(s) saved. Nothing was sent.` : `${r.count} email(s) queued.`;
      notify(text);
    }
  }
  const sample = {
    brand: state.settings.brand,
    name: 'Student',
    program: 'Foundations + project',
    week: '7',
    deadline: state.settings.checkinHour,
    dashboard: window.location.origin + '/dashboard'
  };
  const previewText = value => (value || '').replace(/\{\{(\w+)\}\}/g, (_, key) => sample[key] || '');
  return <><PageHeading eyebrow="KEEP STUDENTS INFORMED, NOT OVERWHELMED" title="The right message. At the right time." description="Two sender identities, reusable templates and a clear log of every queued message." action={<Button icon="mail" onClick={() => setSend(true)}>Send or schedule an email</Button>} /><div className="sender-cards"><div><span className="sender-icon"><Icon name="mail" /></span><div><strong>Onboarding</strong><p>Enrollment and welcome messages</p></div><Badge status="neutral">onboarding@yourdomain</Badge></div><div><span className="sender-icon"><Icon name="bell" /></span><div><strong>Communications</strong><p>Reminders, feedback and program updates</p></div><Badge status="neutral">communications@yourdomain</Badge></div></div>{state.demo && <Alert title="Preview-only delivery">The demo records messages in the outbox but never contacts Resend. Real sender addresses and API keys are configured server-side.</Alert>}<div className="email-workspace"><aside className="panel template-nav"><span className="eyebrow">EMAIL TEMPLATES</span>{state.templates.map(t => <button key={t.id} className={id === t.id ? 'active' : ''} onClick={() => setId(t.id)}><Icon name={t.sender === 'onboarding' ? 'mail' : 'bell'} size={18} /><span><strong>{t.name}</strong><small>{t.sender}</small></span><Icon name="arrow" size={14} /></button>)}</aside>{form && <section className="panel email-editor"><div className="panel-heading"><h2>{template?.name}</h2><Button variant="secondary" onClick={() => setPreview(true)} icon="external">Preview</Button></div><form onSubmit={save}><Field label="Sender identity"><select value={form.sender} onChange={e => setForm({
              ...form,
              sender: e.target.value
            })}><option value="onboarding">Onboarding</option><option value="communications">Communications</option></select></Field><Field label="Subject"><input required value={form.subject} onChange={e => setForm({
              ...form,
              subject: e.target.value
            })} /></Field><Field label="Message" hint="Plain-text templates keep student input safe and readable."><textarea required rows={12} className="email-body-input" value={form.body} onChange={e => setForm({
              ...form,
              body: e.target.value
            })} /></Field><div className="variable-hints">{['name', 'brand', 'program', 'week', 'deadline', 'dashboard'].map(v => <code key={v}>{'{{' + v + '}}'}</code>)}</div><div className="form-navigation"><span className="muted">Save your changes before scheduling.</span><Button type="submit" loading={busy}>Save template</Button></div></form></section>}</div><section className="panel space-top"><div className="panel-heading"><h2>Communication history</h2><span className="muted">Accepted means accepted by the provider, not confirmed delivery.</span></div>{state.outbox.length ? <div className="table-wrap"><table><thead><tr><th>Subject / recipient</th><th>Sender</th><th>Scheduled</th><th>Status</th></tr></thead><tbody>{state.outbox.slice(0, 100).map(e => <tr key={e.id}><td><strong>{e.subject}</strong><small className="table-sub">{e.to}</small></td><td>{e.sender}</td><td>{dateTimeLabel(e.scheduledAt)}</td><td><Badge status={e.status} /></td></tr>)}</tbody></table></div> : <Empty icon="mail" title="Your communication history starts here.">Enrollment confirmations, review feedback and scheduled emails will be recorded automatically.</Empty>}</section>{send && <Modal title="Send or schedule a program email" onClose={() => setSend(false)}><form onSubmit={queue}><Field label="Saved template"><select value={id} onChange={e => setId(e.target.value)}>{state.templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field><Field label="Audience"><select value={audience} onChange={e => setAudience(e.target.value)}><option value="active">All active students</option><option value="individual">One student</option><option value="all">All student accounts</option></select></Field>{audience === 'individual' && <Field label="Recipient"><select required value={recipient} onChange={e => setRecipient(e.target.value)}><option value="">Choose a student</option>{state.users.filter(u => u.role === 'student').map(u => <option key={u.id} value={u.id}>{u.name} - {u.email}</option>)}</select></Field>}<Field label="Schedule (IST), or leave blank to queue now"><input type="datetime-local" value={schedule} onChange={e => setSchedule(e.target.value)} /></Field><Alert>Use this for enrollment and program-related communication only. Marketing campaigns require a separate consent and unsubscribe workflow.</Alert><Button type="submit" loading={busy} icon="mail">{state.demo ? 'Create preview emails' : 'Confirm and queue emails'}</Button></form></Modal>}{preview && <Modal title="Email preview" onClose={() => setPreview(false)}><div className="email-preview"><span className="eyebrow">{form.sender.toUpperCase()} / PREVIEW</span><h3>{previewText(form.subject)}</h3><p className="preserve">{previewText(form.body)}</p></div></Modal>}</>;
}
export function AdminSettings() {
  const {
      state,
      mutate
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [tab, setTab] = useState('general'),
    [form, setForm] = useState({
      ...state.settings,
      upgradeRupees: state.settings.upgradePrice ? state.settings.upgradePrice / 100 : ''
    });
  const set = (k, v) => setForm(f => ({
    ...f,
    [k]: v
  }));
  async function save(ev) {
    ev.preventDefault();
    const payload = {
      ...form,
      upgradePrice: form.upgradeRupees === '' ? null : Math.round(Number(form.upgradeRupees) * 100)
    };
    delete payload.upgradeRupees;
    await run(() => mutate('/api/admin/settings', payload, 'PUT'), 'Organization settings saved.');
  }
  const toggle = (key, label, hint) => <label className="toggle-field" key={key}><span><strong>{label}</strong>{hint && <small>{hint}</small>}</span><input type="checkbox" checked={Boolean(form[key])} onChange={e => set(key, e.target.checked)} /></label>;
  return <><PageHeading eyebrow="YOUR ORGANIZATION. YOUR RULES." title="Settings that grow with you." description="Configure the decisions you have made. Keep unresolved choices explicit." /><Tabs value={tab} onChange={setTab} items={[{
      id: 'general',
      label: 'Organization'
    }, {
      id: 'learning',
      label: 'Learning rules'
    }, {
      id: 'policies',
      label: 'Policies & billing'
    }, {
      id: 'launch',
      label: 'Integrations & launch'
    }]} /><form onSubmit={save} className="settings-form"><section className="panel space-top-sm">{tab === 'general' && <><div className="panel-heading"><div><h2>Organization basics</h2><p>CAPE is retained from the uploaded project as a provisional brand.</p></div><Icon name="settings" size={22} /></div><div className="form-grid"><Field label="Brand / organization name"><input required value={form.brand} onChange={e => set('brand', e.target.value)} /></Field><Field label="Tagline"><input value={form.tagline} onChange={e => set('tagline', e.target.value)} /></Field><Field label="Support email"><input type="email" value={form.supportEmail} onChange={e => set('supportEmail', e.target.value)} /></Field><Field label="Next foundation intake start date"><input type="date" value={form.nextStartDate} onChange={e => set('nextStartDate', e.target.value)} /></Field></div>{toggle('admissionsOpen', 'Admissions open', 'Rolling applications with assigned start dates, not mid-course entry.')}{toggle('exportsEnabled', 'Enable student and financial exports', 'This decision was left open. Exports are founder-only and recorded in the audit log.')}<Field label="Placement assistance scope" hint="Describe only support you will actually provide. Do not imply guaranteed employment."><textarea rows={4} value={form.placementDescription} onChange={e => set('placementDescription', e.target.value)} /></Field></>}{tab === 'learning' && <><h2>Program operations</h2><div className="form-grid"><Field label="Sunday check-in cutoff (IST)" hint="23:59 is a configurable default, not a previously confirmed time."><input type="time" required value={form.checkinHour} onChange={e => set('checkinHour', e.target.value)} /></Field><Field label="Attendance approach"><select value={form.attendanceMode} onChange={e => set('attendanceMode', e.target.value)}><option value="undecided">Not decided yet</option><option value="manual">Manual founder tracking</option><option value="not_tracked">Do not track attendance</option></select></Field><Field label="Upgrade price, inclusive of GST (INR)" hint="Leave blank until you have decided. It is not assumed to be the price difference."><input type="number" min={1} step="0.01" value={form.upgradeRupees} onChange={e => set('upgradeRupees', e.target.value)} /></Field><Field label="Passing score out of 100" hint="60 is a proposed default. Confirm your requirements before launch."><input type="number" min={1} max={100} value={form.passScore} onChange={e => set('passScore', Number(e.target.value))} /></Field><Field label="Weekly reminder day"><select value={form.reminderDay} onChange={e => set('reminderDay', Number(e.target.value))}>{['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d, i) => <option key={d} value={i}>{d}</option>)}</select></Field><Field label="Reminder hour (IST, 0-23)"><input type="number" min={0} max={23} value={form.reminderHour} onChange={e => set('reminderHour', Number(e.target.value))} /></Field></div>{toggle('allCheckinsRequired', 'Require approved weekly check-ins for certification', 'All 4 training check-ins, or all 12 for a project certificate.')}{toggle('criteriaConfirmed', 'I have confirmed the completion requirements', 'Required assignments, foundation exam, project defense, scores and completed learning periods are enforced server-side.')}<h3 className="space-top">Specializations available for enrollment</h3><p className="muted">Enable a track only when you can supply the project and mentorship for it.</p><div className="specialization-checkboxes">{SPECIALIZATIONS.map(s => <label key={s.id}><input type="checkbox" checked={form.enabledSpecializations.includes(s.id)} onChange={e => set('enabledSpecializations', e.target.checked ? [...form.enabledSpecializations, s.id] : form.enabledSpecializations.filter(x => x !== s.id))} /><span>{s.name}</span></label>)}</div></>}{tab === 'policies' && <><h2>Policies and billing identity</h2><Alert type="warning">These fields must be reviewed and approved before live enrollment. A saved draft is not legal or tax validation.</Alert><div className="form-grid"><Field label="Legal entity name"><input value={form.legalName} onChange={e => set('legalName', e.target.value)} /></Field><Field label="GSTIN"><input value={form.gstin} maxLength={15} onChange={e => set('gstin', e.target.value)} /></Field><Field label="Supplier state"><input value={form.supplierState} onChange={e => set('supplierState', e.target.value)} /></Field><Field label="Registered business address"><textarea rows={3} value={form.businessAddress} onChange={e => set('businessAddress', e.target.value)} /></Field></div>{toggle('taxConfirmed', 'GST registration and 18% treatment have been confirmed', 'Prices remain INR 4,000 and INR 8,000 inclusive. No GST is added at checkout.')}<Field label="Privacy notice"><textarea rows={8} value={form.privacyText} onChange={e => set('privacyText', e.target.value)} placeholder="Publish your approved data collection, retention, deletion, grievance and privacy terms." /></Field><Field label="Terms of enrollment"><textarea rows={8} value={form.termsText} onChange={e => set('termsText', e.target.value)} placeholder="Define training delivery, attendance, acceptable use, assessments, ownership and support." /></Field><Field label="Refund and cancellation policy"><textarea rows={6} value={form.refundText} onChange={e => set('refundText', e.target.value)} /></Field><Field label="Public certificate verification notice"><textarea rows={3} value={form.publicVerificationNotice} onChange={e => set('publicVerificationNotice', e.target.value)} /></Field>{toggle('policiesApproved', 'The published policies have been reviewed and approved', 'Include pre-start refunds, organization cancellation, failed/duplicate payments and applicable legal exceptions.')}</>}{tab === 'launch' && <><h2>Integration status</h2><p>Secrets and sender identities belong in the server environment, never in browser code or this form.</p><div className="integration-list">{[['google', 'Google sign-in', 'Supabase Auth + verified Google identity', 'Supabase URL, publishable/anon key, Google OAuth configuration and ADMIN_EMAIL'], ['razorpay', 'Razorpay checkout', 'Server-created orders + signed webhooks', 'RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET'], ['resend', 'Resend email', 'Two verified sender addresses', 'RESEND_API_KEY, EMAIL_ONBOARDING, EMAIL_COMMUNICATIONS, EMAIL_REPLY_TO']].map(([key, title, description, env]) => <div className="integration-row" key={key}><span className="integration-icon"><Icon name={key === 'google' ? 'shield' : key === 'razorpay' ? 'wallet' : 'mail'} /></span><div><h3>{title}</h3><p>{description}</p><code>{env}</code></div><Badge status={state.integrations[key] ? 'active' : 'neutral'}>{state.integrations[key] ? 'Configured' : 'Needs configuration'}</Badge></div>)}</div>{state.demo && <Alert title="Local demo mode is active.">Demo logins, data and payments are isolated from live mode. Live deployment starts with an empty database and requires real configuration. A configured key does not prove a live integration has been tested.</Alert>}<h3 className="space-top">Current checkout readiness</h3>{state.readiness.blockers.length ? <ul className="requirements-list">{state.readiness.blockers.map(b => <li key={b}><Icon name="flag" size={15} />{b}</li>)}</ul> : <Badge status="approved">{state.demo ? 'Demo checkout is available' : 'Configuration gates passed - verify end-to-end before launch'}</Badge>}<div className="space-top"><h3>Live launch checklist</h3><p className="prose">Verify domain and email DNS, complete Google sign-in setup, test Razorpay capture and webhook retries, publish approved policies, choose intake dates, populate real content, test backups and private-file access, and review the full checklist in the project documentation.</p></div></>}{tab !== 'launch' && <div className="form-navigation"><span className="muted">Changes are recorded in the audit log.</span><Button type="submit" loading={busy} icon="check">Save settings</Button></div>}</section></form><section className="panel space-top"><div className="panel-heading"><h2>Recent administrative activity</h2><Icon name="shield" size={20} /></div>{state.audit.slice(0, 8).map(a => <div className="audit-row" key={a.id}><span className="audit-dot" /><div><strong>{a.action.replaceAll('_', ' ')}</strong><small>{a.target}{a.detail ? ' - ' + a.detail : ''}</small></div><span>{dateTimeLabel(a.createdAt)}</span></div>)}{!state.audit.length && <p className="muted">Saved changes, reviews, exports and payment events will appear here.</p>}</section></>;
}
