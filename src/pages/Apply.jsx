import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { usePlatform, useAction, dateLabel } from '../lib/platform';
import { checkout } from '../lib/checkout';
import { PROGRAMS, SPECIALIZATIONS, money, programById } from '../../shared/catalog';
import { Icon, Button, Field, Alert, Empty } from '../components/UI';
export default function Apply() {
  const {
      me,
      config,
      state,
      mutate,
      reload,
      notify
    } = usePlatform(),
    {
      busy,
      run
    } = useAction();
  const [params] = useSearchParams(),
    navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => ({
    name: state?.application?.name || me?.name || '',
    phone: '',
    city: '',
    state: '',
    college: '',
    degree: '',
    graduation: '',
    experience: 'Beginner',
    goals: '',
    availability: '',
    program: params.get('program') === 'foundation' ? 'foundation' : 'project',
    preference: params.get('interest') || '',
    secondPreference: '',
    consent: false,
    ...state?.application
  }));
  const set = (key, value) => setForm(f => ({
    ...f,
    [key]: value
  }));
  const p = programById(form.program),
    taxable = Math.round(p.price * 100 / 118),
    gst = p.price - taxable;
  if (!me) return <section className="container section"><Empty icon="shield" title="Start with your Google account." action={<Button to={`/login?next=${encodeURIComponent('/apply?' + params.toString())}`} icon="arrow">Continue to sign in</Button>}>Sign in first so your application, payment and student workspace stay connected to the same account.</Empty></section>;
  if (me.role === 'admin') return <section className="container section"><Empty title="You are in the founder account." action={<Button to="/login">Choose a student account</Button>}>Applications belong to student accounts. Use the demo applicant to test enrollment.</Empty></section>;
  if (state?.enrollment && state.enrollment.status !== 'refunded') return <section className="container section"><Empty icon="check" title="You already have a place here." action={<Button to="/dashboard" icon="arrow">Open your workspace</Button>}>Your enrollment is saved. Foundation students can request an upgrade from Payments &amp; profile.</Empty></section>;
  async function submit(e) {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      return;
    }
    const result = await run(async () => {
      await mutate('/api/applications', form);
      const payment = await checkout({
        program: form.program,
        user: me,
        brand: config.settings.brand
      });
      await reload();
      return payment;
    });
    if (result) {
      notify(result.status === 'paid' ? 'Your enrollment is confirmed. Welcome aboard.' : result.message, result.status === 'paid' ? 'success' : 'info');
      navigate('/dashboard');
    }
  }
  return <section className="container apply-page section"><div className="eyebrow">ENROLLMENT // YOUR FIRST STEP</div><h1>BUILD YOUR FOUNDATIONS.</h1><p className="lead">Choose your program. Share your interests. Review your details before payment.</p><div className="application-layout"><form onSubmit={submit} className="application-form"><div className="form-steps">{['About you', 'Your direction', 'Review & enroll'].map((label, i) => <div key={label} className={step >= i + 1 ? 'active' : ''}><span>{step > i + 1 ? <Icon name="check" size={14} /> : i + 1}</span>{label}</div>)}</div>{step === 1 && <><h2>First, introduce yourself.</h2><p>Eligibility is simple: an interest in cybersecurity. College information helps us understand your starting point.</p><div className="form-grid"><Field label="Full name *"><input required value={form.name} onChange={e => set('name', e.target.value)} minLength={2} maxLength={120} /></Field><Field label="Google account email"><input value={me.email} disabled /></Field><Field label="Phone number (optional)"><input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} maxLength={30} /></Field><Field label="State / Union territory *" hint="Used to prepare your billing record."><input required value={form.state} onChange={e => set('state', e.target.value)} maxLength={100} placeholder="e.g. Tamil Nadu" /></Field><Field label="City (optional)"><input value={form.city} onChange={e => set('city', e.target.value)} /></Field><Field label="College / institution (optional)"><input value={form.college} onChange={e => set('college', e.target.value)} /></Field><Field label="Degree / course (optional)"><input value={form.degree} onChange={e => set('degree', e.target.value)} /></Field><Field label="Graduation year (optional)"><input inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={form.graduation} onChange={e => set('graduation', e.target.value)} /></Field></div></>}{step === 2 && <><h2>Where would you like to go?</h2><p>Everyone starts with the same foundations. Your project, if included, follows your first preference.</p><fieldset className="program-fieldset"><legend>Choose your program *</legend><div className="program-options">{PROGRAMS.map(x => <label className={`program-option ${form.program === x.id ? 'selected' : ''}`} key={x.id}><input type="radio" name="program" value={x.id} checked={form.program === x.id} onChange={() => set('program', x.id)} /><div><strong>{x.label}</strong><span>{x.weeks} weeks &middot; GST included</span></div><b>{money(x.price)}</b></label>)}</div></fieldset><div className="form-grid"><Field label="First-choice specialization *"><select required value={form.preference} onChange={e => set('preference', e.target.value)}><option value="">Select your interest</option>{SPECIALIZATIONS.filter(s => config.settings.enabledSpecializations.includes(s.id)).map(s => <option value={s.id} key={s.id}>{s.name}</option>)}</select></Field><Field label="Another area of interest (optional)"><select value={form.secondPreference} onChange={e => set('secondPreference', e.target.value)}><option value="">None selected</option>{SPECIALIZATIONS.filter(s => s.id !== form.preference).map(s => <option value={s.id} key={s.id}>{s.name}</option>)}</select></Field><Field label="Your current experience"><select value={form.experience} onChange={e => set('experience', e.target.value)}>{['Beginner', 'Some fundamentals', 'Intermediate', 'Experienced'].map(x => <option key={x}>{x}</option>)}</select></Field><Field label="Availability (optional)"><input value={form.availability} onChange={e => set('availability', e.target.value)} placeholder="e.g. Weekday evenings / weekends" /></Field></div><Field label="What do you hope to achieve? (optional)"><textarea rows={4} value={form.goals} onChange={e => set('goals', e.target.value)} placeholder="Tell us what brought you here." /></Field><Alert>You can change your first preference before your project phase begins. A second interest will not automatically replace your first choice.</Alert></>}{step === 3 && <><h2>Your next step, at a glance.</h2><p>Check your details before confirming your enrollment.</p><dl className="details-list"><div><dt>Student</dt><dd>{form.name}</dd></div><div><dt>Email</dt><dd>{me.email}</dd></div><div><dt>Program</dt><dd>{p.label} &middot; {p.weeks} weeks</dd></div><div><dt>First preference</dt><dd>{SPECIALIZATIONS.find(s => s.id === form.preference)?.name}</dd></div><div><dt>Intake start</dt><dd>{dateLabel(config.settings.nextStartDate)}</dd></div></dl>{config.demo && <Alert title="This checkout is a demonstration.">No payment gateway will open and no money will be collected. Your demo enrollment will be saved.</Alert>}<Alert title="What you are enrolling in">Live foundation training{form.program === 'project' ? ' plus a guided specialization project' : ''}. Certificates require successful completion. Placement assistance is not a job guarantee. No refunds after training begins, subject to applicable law.</Alert><label className="checkbox-field"><input type="checkbox" required checked={form.consent} onChange={e => set('consent', e.target.checked)} /><span>I have read and accept the <Link to="/terms" target="_blank">terms of enrollment</Link>, <Link to="/privacy" target="_blank">privacy notice</Link>, and <Link to="/refund-policy" target="_blank">refund policy</Link>. I understand that certificates have completion requirements and placement is not guaranteed.</span></label>{!config.demo && !config.checkoutAvailable && <Alert type="warning">Live enrollment is not open yet. The organization is completing its setup.</Alert>}</>}<div className="form-navigation">{step > 1 ? <Button type="button" variant="ghost" onClick={() => setStep(step - 1)} disabled={busy}>Back</Button> : <span />}<Button type="submit" loading={busy} disabled={step === 3 && !config.demo && !config.checkoutAvailable} icon="arrow">{step < 3 ? 'Continue' : config.demo ? 'Complete demo enrollment' : `Pay ${money(p.price)} & enroll`}</Button></div></form><aside className="enrollment-summary"><span className="eyebrow">YOUR LEARNING PLAN</span><h3>{p.label}</h3><span className="summary-duration"><Icon name="calendar" size={16} />{p.weeks} weeks &middot; Live online</span><div className="summary-price">{money(p.price)}</div><span className="muted">The full price. Inclusive of 18% GST.</span><hr /><dl className="price-breakdown"><div><dt>Training{p.id === 'project' ? ' + project' : ''}</dt><dd>{money(taxable, 2)}</dd></div><div><dt>GST (18%)</dt><dd>{money(gst, 2)}</dd></div><div className="total"><dt>Total payable</dt><dd>{money(p.price)}</dd></div></dl><hr /><div className="summary-notes"><p><Icon name="check" size={16} />4 weeks of common foundations</p>{p.id === 'project' && <p><Icon name="check" size={16} />8-week specialization project</p>}<p><Icon name="check" size={16} />Weekly check-ins &amp; feedback</p><p><Icon name="check" size={16} />Your own private dashboard</p></div><div className="secure-note"><Icon name="lock" size={16} />{config.demo ? 'Demo checkout - no charge' : 'Secure checkout with Razorpay'}</div></aside></div></section>;
}
