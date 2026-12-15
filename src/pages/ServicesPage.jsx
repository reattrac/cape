import { Link } from 'react-router-dom'
import ServicesSection from '../sections/ServicesSection'
import CTASection from '../sections/CTASection'
import './PageLayout.css'

export default function ServicesPage({ onBookClick }) {
  return (
    <div className="page-wrapper page-wrapper--with-backlink">
      <div className="container page-backlink-bar">
        <Link to="/" className="backlink">
          <span className="backlink-arrow">←</span> BACK TO HOME
        </Link>
        <span className="page-breadcrumb">CAPE STUDIO / SPECIALIZATIONS</span>
      </div>

      <ServicesSection onBookClick={onBookClick} />
      <CTASection onBookClick={onBookClick} />
    </div>
  )
}
