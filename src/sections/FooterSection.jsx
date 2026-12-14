import FlowingMenu from '../components/FlowingMenu'
import './FooterSection.css'

export default function FooterSection({ onBookClick }) {
  const menuItems = [
    { text: 'Our Programs', link: '/programs' },
    { text: 'Specializations', link: '/specializations' },
    { text: 'Learning Approach', link: '/approach' },
    { text: 'Student Dashboard', link: '/dashboard' },
    { text: 'Verify a Certificate', link: '/verify' },
    { text: 'Enroll Online', link: '/apply' },
  ]

  return (
    <footer className="footer-section">
      <div className="footer-top">
        <div className="container footer-top-inner">
          <div className="footer-left">
            <span className="section-label">GET IN TOUCH</span>
            <h3 className="footer-heading">READY TO BUILD YOUR SECURITY SKILLS?</h3>
            <p className="footer-sub">
              Begin with the foundations. Build a project in the field that interests you.
            </p>
          </div>
          <div className="footer-right">
            <a href="/apply" className="contact-link">
              START YOUR APPLICATION
            </a>
            <span className="location-tag">INDIA / LIVE ONLINE / ROLLING ADMISSIONS</span>
          </div>
        </div>
      </div>

      <div className="flowing-menu-wrapper">
        <FlowingMenu
          items={menuItems}
          textColor="#24301e"
          bgColor="#e7dfcf"
          marqueeBgColor="#24301e"
          marqueeTextColor="#f3ece0"
          borderColor="rgba(36, 48, 30, 0.16)"
        />
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <div className="footer-brand">
            <img src="/logo_black.png" alt="Cape Studio Logo" className="footer-logo-img" />
            <span className="footer-copy">
              © {new Date().getFullYear()} CAPE STUDIO. ALL RIGHTS RESERVED.
            </span>
          </div>
          <div className="footer-url">
            <a href="/privacy">PRIVACY</a> <a href="/terms">TERMS</a> <a href="/refund-policy">REFUNDS</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
