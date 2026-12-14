import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'
import './Nav.css'

export default function Nav({ onBookClick, links, ctaLabel = 'Enroll Now', footerLabel = 'Choose Your Program' }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()
  const drawerRef = useRef(null)
  const toggleRef = useRef(null)

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen)
  const closeSidebar = () => setIsSidebarOpen(false)

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
    closeSidebar()
  }, [location.pathname])

  useEffect(() => {
    if (!isSidebarOpen) return
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    drawerRef.current?.querySelector('button')?.focus()
    const onKey = e => {
      if (e.key === 'Escape') closeSidebar()
      if (e.key === 'Tab') {
        const items = drawerRef.current?.querySelectorAll('a[href],button')
        if (!items?.length) return
        if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items[items.length-1].focus() }
        if (!e.shiftKey && document.activeElement === items[items.length-1]) { e.preventDefault(); items[0].focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; previous?.focus() }
  }, [isSidebarOpen])

  const navLinks = [
    { num: '00', label: 'HOME', to: '/' },
    { num: '01', label: 'OUR PROGRAMS', to: '/programs' },
    { num: '02', label: 'SPECIALIZATIONS', to: '/specializations' },
    { num: '03', label: 'LEARNING APPROACH', to: '/approach' },
    { num: '04', label: 'PROJECT LIBRARY', to: '/projects' },
    { num: '05', label: 'STUDENT LOGIN', to: '/login' },
    { num: '06', label: 'VERIFY CERTIFICATE', to: '/verify' },
  ]

  return (
    <>
      <header className="top-nav" role="banner">
        <Link to="/" className="top-nav__logo-link" aria-label="Cape Studio — Home">
          <Logo />
        </Link>

        <div className="top-nav__actions">
          <button type="button" onClick={onBookClick} className="btn btn--primary top-nav__cta">
            {ctaLabel}
          </button>

          <button
            type="button"
            ref={toggleRef}
            onClick={toggleSidebar}
            aria-expanded={isSidebarOpen}
            aria-controls="site-drawer"
            className="sidebar-toggle"
            aria-label="Toggle Navigation Sidebar"
          >
            <span className="sidebar-toggle__line"></span>
            <span className="sidebar-toggle__line"></span>
            <span className="sidebar-toggle__text">MENU</span>
          </button>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="sidebar-backdrop" onClick={closeSidebar} />
      )}

      {/* Slide-out Sidebar Drawer */}
      <aside id="site-drawer" ref={drawerRef} inert={!isSidebarOpen ? '' : undefined} aria-hidden={!isSidebarOpen} className={`sidebar-drawer ${isSidebarOpen ? 'sidebar-drawer--open' : ''}`}>
        <div className="sidebar-drawer__header">
          <div className="sidebar-drawer__brand">
            <Logo />
            <span className="sidebar-tag">CYBERSECURITY FOUNDATIONS & PROJECTS</span>
          </div>

          <button
            type="button"
            onClick={closeSidebar}
            className="sidebar-close"
            aria-label="Close Sidebar"
          >
            ✕
          </button>
        </div>

        <nav className="sidebar-nav">
          <ul className="sidebar-links">
            {(links || navLinks).map((link) => (
              <li key={link.num}>
                <Link
                  to={link.to}
                  onClick={closeSidebar}
                  className={`sidebar-link ${location.pathname === link.to ? 'sidebar-link--active' : ''}`}
                >
                  <span className="sidebar-link__num">{link.num}</span>
                  <span className="sidebar-link__label">{link.label}</span>
                  <span className="sidebar-link__arrow">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-drawer__footer">
          <button
            type="button"
            onClick={() => {
              closeSidebar()
              onBookClick()
            }}
            className="btn btn--primary sidebar-cta"
          >
            {footerLabel} →
          </button>
          <div className="sidebar-footer-note">
            <span>CAPE STUDIO</span>
            <span>ONLINE / INDIA</span>
          </div>
        </div>
      </aside>
    </>
  )
}
