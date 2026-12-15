import { Link } from 'react-router-dom'
import ProofSection from '../sections/ProofSection'
import InteractiveMetrics from '../components/InteractiveMetrics'
import CTASection from '../sections/CTASection'
import './PageLayout.css'

export default function ProofPage({ onBookClick }) {
  return (
    <div className="page-wrapper page-wrapper--with-backlink">
      <div className="container page-backlink-bar">
        <Link to="/" className="backlink">
          <span className="backlink-arrow">←</span> BACK TO HOME
        </Link>
        <span className="page-breadcrumb">CAPE STUDIO / OUR PROGRAMS</span>
      </div>

      <ProofSection />
      <InteractiveMetrics onBookClick={onBookClick} />
      <CTASection onBookClick={onBookClick} />
    </div>
  )
}
