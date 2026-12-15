import { Link } from 'react-router-dom'
import PhilosophySection from '../sections/PhilosophySection'
import CTASection from '../sections/CTASection'
import './PageLayout.css'

export default function PhilosophyPage({ onBookClick }) {
  return (
    <div className="page-wrapper page-wrapper--with-backlink">
      <div className="container page-backlink-bar">
        <Link to="/" className="backlink">
          <span className="backlink-arrow">←</span> BACK TO HOME
        </Link>
        <span className="page-breadcrumb">CAPE STUDIO / LEARNING APPROACH</span>
      </div>

      <PhilosophySection onBookClick={onBookClick} />
      <CTASection onBookClick={onBookClick} />
    </div>
  )
}
