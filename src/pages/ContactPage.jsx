import { Link } from 'react-router-dom'
import CTASection from '../sections/CTASection'
import './PageLayout.css'

export default function ContactPage({ onBookClick }) {
  return (
    <div className="page-wrapper page-wrapper--with-backlink" style={{ paddingTop: '140px' }}>
      <div className="container page-backlink-bar">
        <Link to="/" className="backlink">
          <span className="backlink-arrow">←</span> BACK TO HOME
        </Link>
        <span className="page-breadcrumb">CAPE STUDIO / ENROLLMENT</span>
      </div>

      <div className="container" style={{ margin: '40px auto 80px auto' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(3rem, 6vw, 6rem)', color: 'var(--olive-primary)', textTransform: 'uppercase', marginBottom: '20px' }}>
          START YOUR LEARNING JOURNEY
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.2rem', color: 'var(--olive-muted)', maxWidth: '700px', lineHeight: '1.6' }}>
          Explore live cybersecurity foundations and specialization projects. Enroll online, track your progress and receive weekly feedback.
        </p>
      </div>

      <CTASection onBookClick={onBookClick} />
    </div>
  )
}
