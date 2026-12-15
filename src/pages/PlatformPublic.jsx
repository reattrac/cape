import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { usePlatform, useAction, api, dateLabel } from '../lib/platform';
import { Icon, Button, Badge, Field, Alert, Empty, PageHeading, SectionTitle } from '../components/UI';
import { PROGRAMS, SPECIALIZATIONS, CURRICULUM, money } from '../../shared/catalog';
export function Login() {
  const {
    config,
    me,
    mutate
  } = usePlatform();
  const {
    busy,
    run
  } = useAction();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mfaCode, setMfaCode] = useState('');
  const next = params.get('next');
  const destination = next?.startsWith('/apply') && !next.startsWith('//') ? next : null;
  const mfaRequired = params.get('mfa') === 'required';
  const mfaSetupRequired = params.get('mfa') === 'setup-required';
  async function demo(role) {
    const result = await run(() => mutate('/api/demo/login', {
      role
    }));
    if (result) navigate(role === 'admin' ? '/admin' : role === 'applicant' ? destination || '/apply' : '/dashboard');
  }
  return <section className="login-section container"><div className="login-story"><span className="eyebrow">YOUR PRIVATE LEARNING WORKSPACE</span><h1>YOUR WORK.<br />YOUR PROGRESS.</h1><p>Your sessions, project work, check-ins and feedback. All in one focused workspace.</p><div className="login-decoration"><span><Icon name="book" size={32} /></span><span><Icon name="folder" size={32} /></span><span><Icon name="award" size={32} /></span></div><span className="inline-note"><Icon name="lock" size={16} />Private dashboards. Human feedback.</span></div><div className="login-card"><span className="spec-icon"><Icon name="shield" size={26} /></span><h2>{mfaRequired ? 'VERIFY YOUR SIGN-IN.' : 'WELCOME TO YOUR WORKSPACE.'}</h2>{mfaRequired ? <><p>Enter the current six-digit code from the authenticator configured for the founder account.</p><form onSubmit={async e => { e.preventDefault(); const result = await run(() => mutate('/api/auth/admin-mfa', { code: mfaCode })); if (result) navigate('/admin'); }}><Field label="Authenticator code"><input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={mfaCode} onChange={e => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))} /></Field><Button className="full-width" type="submit" loading={busy} icon="lock">Verify and continue</Button></form></> : <><p>Use your Google account to access your program.</p>{mfaSetupRequired && <Alert type="warning" title="Founder MFA is not configured.">Administrator sign-in is blocked until an authenticator secret is configured securely on the server.</Alert>}{config.demo ? <><Alert title="Local demonstration">These are fictional accounts. Payments are simulated and emails are preview-only.</Alert><Button className="full-width" onClick={() => demo('student')} loading={busy} icon="arrow">Explore the student dashboard</Button><Button className="full-width" variant="secondary" onClick={() => demo('admin')} disabled={busy} icon="shield">Open the founder workspace</Button><button className="text-btn centered" onClick={() => demo('applicant')} disabled={busy}>Try the application &amp; demo checkout <Icon name="arrow" size={15} /></button></> : <><Button href="/api/auth/google" className="full-width" variant="secondary"><span className="google-g">G</span>Continue with Google</Button>{!config.googleConfigured && <Alert type="warning">Google sign-in still needs to be configured by the organization.</Alert>}</>}<small>By continuing, you acknowledge the <Link to="/privacy">privacy notice</Link> and <Link to="/terms">terms</Link>.</small>{me && <Link className="text-link" to={me.role === 'admin' ? '/admin' : '/dashboard'}>Return to your current workspace<Icon name="arrow" size={15} /></Link>}</>}</div></section>;
}
export function Verify() {
  const {
    id
  } = useParams();
  const [value, setValue] = useState(id || ''),
    [result, setResult] = useState(null),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!id) return;
    setValue(id);
    setLoading(true);
    setError('');
    setResult(null);
    api(`/api/verify/${encodeURIComponent(id)}`).then(setResult).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [id]);
  return <section className="container section verify-page"><div className="verify-intro"><span className="spec-icon"><Icon name="award" size={30} /></span><div className="eyebrow">TRUST, WITH A WAY TO VERIFY IT.</div><h1>Verify a certificate.</h1><p>Enter the unique certificate ID or scan the QR code on the certificate to confirm its current status.</p></div><form className="verify-form" onSubmit={e => {
      e.preventDefault();
      navigate('/verify/' + encodeURIComponent(value.trim()));
    }}><Field label="Certificate ID"><input required value={value} onChange={e => setValue(e.target.value)} placeholder="CAPE-TR-..." maxLength={100} /></Field><Button type="submit" loading={loading} icon="search">Verify</Button></form>{error && <Alert type="warning" title="We could not verify this certificate.">{error}</Alert>}{result && <article className="verification-result"><div className="row-between"><span className="eyebrow">{result.brand} / VERIFICATION RECORD</span><Badge status={result.status === 'valid' ? 'approved' : 'revoked'}>{result.status === 'valid' ? 'Valid certificate' : 'Revoked certificate'}</Badge></div>{result.demo && <Alert type="warning">Demonstration record only. This is not a real credential.</Alert>}<h2>{result.name}</h2><p>{result.program}</p><dl className="details-list"><div><dt>Certificate type</dt><dd>{result.type === 'training' ? 'Training completion' : 'Project completion'}</dd></div><div><dt>Issue date</dt><dd>{dateLabel(result.issuedAt)}</dd></div><div><dt>Unique ID</dt><dd className="mono">{result.id}</dd></div></dl><img className="certificate-qr" src={`/api/verify/${result.id}/qr.svg`} alt="QR code linking to this verification record" /></article>}<p className="muted centered">Verification confirms issuance and status. It is not an employment or professional licensing credential.</p></section>;
}
export function Policy({
  kind
}) {
  const {
    config
  } = usePlatform();
  const names = {
    privacy: 'Privacy notice',
    terms: 'Terms of enrollment',
    refund: 'Refund & cancellation policy'
  };
  const content = config.settings[kind === 'refund' ? 'refundText' : kind === 'privacy' ? 'privacyText' : 'termsText'];
  return <section className="container section policy-page"><PageHeading eyebrow="POLICIES" title={names[kind]} />{(!content || config.demo || !config.settings.policiesApproved) && <Alert type="warning" title="Policy draft — approval pending.">The policies still require organization and legal review. Live enrollment remains unavailable until the organization approves finalized policies and refund terms.</Alert>}<div className="prose preserve">{content || 'The complete policy has not been published yet. Please do not make a payment until the final terms are available.'}</div>{kind === 'privacy' && <Alert title="Certificate verification">{config.settings.publicVerificationNotice}</Alert>}</section>;
}
export function NotFound() {
  return <div className="container section"><Empty title="This page is not on the roadmap." icon="search" action={<Button to="/">Back to the homepage</Button>}>The link may have changed. Your workspace is still right where you left it.</Empty></div>;
}
