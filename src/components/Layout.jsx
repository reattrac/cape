import { useState, useEffect, useCallback } from 'react'
import { Link, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom'
import Nav from './Nav'
import FooterSection from '../sections/FooterSection'
import BookingModal from './BookingModal'
import { usePlatform, useAction } from '../lib/platform'
import { Loading, Alert, Button } from './UI'
import '../pages/PageLayout.css'

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return <><a className="cape-skip" href="#main-content">Skip to content</a><Nav onBookClick={() => setOpen(true)} /><main id="main-content"><Outlet context={{onEnroll: () => setOpen(true)}} /></main><FooterSection onBookClick={() => setOpen(true)} /><BookingModal isOpen={open} onClose={close} /></>
}

export function PlatformPage() {
  const { loading, error } = usePlatform()
  return <div className="platform-scope platform-public">{loading ? <Loading /> : error ? <div className="container section"><Alert type="warning" title="Start the platform server to continue.">{error} Run <code>node server/index.js</code> from the project folder.</Alert><Button onClick={() => location.reload()}>Reload</Button></div> : <Outlet />}</div>
}

const studentNav = [
  ['', 'OVERVIEW'], ['learning', 'MY LEARNING'], ['checkins', 'WEEKLY CHECK-INS'], ['project', 'MY PROJECT'], ['assessments', 'ASSESSMENTS'], ['certificates', 'CERTIFICATES'], ['account', 'PAYMENTS & PROFILE']
]
const adminNav = [
  ['', 'OVERVIEW'], ['students', 'STUDENTS & ADMISSIONS'], ['reviews', 'REVIEW QUEUE'], ['learning', 'LEARNING & SESSIONS'], ['projects', 'PROJECTS'], ['assessments', 'ASSESSMENTS'], ['payments', 'PAYMENTS'], ['certificates', 'CERTIFICATES'], ['communications', 'COMMUNICATIONS'], ['settings', 'SETTINGS']
]
export function Workspace({ admin = false }) {
  const { me, state, config, loading, error, mutate } = usePlatform()
  const { run, busy } = useAction()
  const navigate = useNavigate()
  const location = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])
  if (loading) return <div className="platform-scope"><Loading /></div>
  if (error) return <div className="platform-scope container section"><Alert title="The platform server is unavailable." type="warning">{error}</Alert></div>
  if (!me) return <Navigate to="/login" replace />
  if (admin && me.role !== 'admin') return <Navigate to="/dashboard" replace />
  if (!admin && me.role === 'admin') return <Navigate to="/admin" replace />
  if (!state) return <div className="platform-scope"><Loading /></div>
  const base = admin ? '/admin' : '/dashboard'
  const items = admin ? adminNav : studentNav
  const links = [{num:'00',label:'BACK TO WEBSITE',to:'/'}, ...items.map(([path,label], i) => ({num:String(i+1).padStart(2,'0'),label,to:base+(path?'/'+path:'')}))]
  const active = items.find(([path]) => location.pathname === base+(path?'/'+path:''))?.[1] || 'OVERVIEW'
  const logout = () => run(async () => { await mutate('/api/logout',{}); navigate('/login') })
  return <><a className="cape-skip" href="#workspace-main">Skip to workspace</a><Nav links={links} onBookClick={logout} ctaLabel={busy ? 'Signing Out' : 'Sign Out'} footerLabel="Sign Out" /><div className="cape-workspace page-wrapper"><div className="container page-backlink-bar"><Link to="/" className="backlink"><span className="backlink-arrow">&larr;</span>BACK TO WEBSITE</Link><span className="page-breadcrumb">CAPE STUDIO / {admin ? 'FOUNDER WORKSPACE' : 'STUDENT WORKSPACE'}</span></div><div className="container"><div className="cape-workspace-meta"><span className="section-label">{admin ? 'ORGANIZATION CONTROL' : 'YOUR LEARNING JOURNEY'} // {active}</span>{config.demo && <Link className="service-card__tag" to="/login">DEMO / SAMPLE DATA</Link>}</div><nav className="cape-workspace-tabs" aria-label={admin?'Founder workspace':'Student workspace'}>{items.map(([path,label], i) => <Link className={`cape-workspace-tab ${location.pathname===base+(path?'/'+path:'')?'is-active':''}`} to={base+(path?'/'+path:'')} key={path} aria-current={location.pathname===base+(path?'/'+path:'')?'page':undefined}><span>{String(i+1).padStart(2,'0')}</span>{label}</Link>)}</nav></div><div className="platform-scope"><main id="workspace-main" className="cape-workspace-main container"><Outlet /></main></div><footer className="cape-workspace-footer container"><span>CAPE STUDIO / LEARN. BUILD. SECURE.</span><span>{config.demo?'LOCAL DEMO. NO REAL PAYMENTS OR EMAILS.':'ALL SCHEDULES USE INDIA STANDARD TIME.'}</span></footer></div></>
}
