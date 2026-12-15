import { Link } from 'react-router-dom'
import CaseStudiesSection from '../sections/CaseStudiesSection'
import CTASection from '../sections/CTASection'
import './PageLayout.css'

export default function CasesPage({ onBookClick }) {
  return (
    <div className="page-wrapper page-wrapper--with-backlink">
      <div className="container page-backlink-bar">
        <Link to="/" className="backlink">
          <span className="backlink-arrow">←</span> BACK TO HOME
        </Link>
        <span className="page-breadcrumb">CAPE STUDIO / PROJECT LIBRARY</span>
      </div>

      <CaseStudiesSection />
      <CTASection onBookClick={onBookClick} />
    </div>
  )
}
