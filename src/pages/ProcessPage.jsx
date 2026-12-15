import { Link } from 'react-router-dom'
import ProcessSection from '../sections/ProcessSection'
import CTASection from '../sections/CTASection'
import './PageLayout.css'

export default function ProcessPage({ onBookClick }) {
  return (
    <div className="page-wrapper page-wrapper--with-backlink">
      <div className="container page-backlink-bar">
        <Link to="/" className="backlink">
          <span className="backlink-arrow">←</span> BACK TO HOME
        </Link>
        <span className="page-breadcrumb">CAPE STUDIO / LEARNING PROCESS</span>
      </div>

      <ProcessSection />
      <CTASection onBookClick={onBookClick} />
    </div>
  )
}
