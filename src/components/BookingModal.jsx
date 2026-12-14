import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { PROGRAMS, SPECIALIZATIONS, money } from '../../shared/catalog'
import './BookingModal.css'

// Same modal shell, form fields and button styles as the supplied component.
export default function BookingModal({ isOpen, onClose }) {
  const [program, setProgram] = useState('project')
  const [interest, setInterest] = useState('')
  const navigate = useNavigate()
  const ref = useRef(null)
  useEffect(() => {
    if (!isOpen) return
    const prior = document.activeElement
    ref.current?.querySelector('button')?.focus()
    const key = e => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const items = ref.current?.querySelectorAll('button, select, a[href]')
        if (!items?.length) return
        if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items[items.length - 1].focus() }
        if (!e.shiftKey && document.activeElement === items[items.length - 1]) { e.preventDefault(); items[0].focus() }
      }
    }
    document.addEventListener('keydown', key)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = overflow; prior?.focus() }
  }, [isOpen, onClose])
  if (!isOpen) return null
  const p = PROGRAMS.find(x => x.id === program)
  return <div className="modal-backdrop" onClick={onClose}><div ref={ref} className="modal-content" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="enroll-title"><button className="modal-close" onClick={onClose} aria-label="Close enrollment dialog">&#10005;</button><div className="modal-header"><span className="section-label">YOUR LEARNING STARTS HERE</span><h2 className="modal-title" id="enroll-title">CHOOSE YOUR PROGRAM</h2><p className="modal-sub">The same foundations. Your own direction. Select a program, then sign in to complete your application and payment.</p></div><form className="modal-form" onSubmit={e => { e.preventDefault(); onClose(); navigate(`/apply?program=${program}${interest ? `&interest=${interest}` : ''}`) }}><div className="form-group"><label htmlFor="enroll-program">PROGRAM / GST INCLUDED</label><select id="enroll-program" value={program} onChange={e => setProgram(e.target.value)}>{PROGRAMS.map(x => <option value={x.id} key={x.id}>{x.label} / {x.weeks} weeks / {money(x.price)}</option>)}</select></div><div className="form-group"><label htmlFor="enroll-interest">PRIMARY INTEREST</label><select id="enroll-interest" value={interest} onChange={e => setInterest(e.target.value)}><option value="">Choose during your application</option>{SPECIALIZATIONS.map(x => <option value={x.id} key={x.id}>{x.name}</option>)}</select></div><div className="modal-metrics-preview"><div className="metric-tag">{p.weeks} WEEKS / LIVE ONLINE</div><div className="metric-tag">{money(p.price)} TOTAL / NO ADDED GST</div></div><p className="modal-sub">You will review the full application, start-date information and policies before payment. This step does not charge you.</p><button type="submit" className="btn btn--primary modal-submit">CONTINUE TO APPLICATION &rarr;</button></form></div></div>
}
