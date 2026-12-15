import DomeGallery from '../components/DomeGallery'
import './PortfolioSection.css'

export default function PortfolioSection() {
  const images = [
    { src: '/1.jpg', alt: 'Cape Showcase 1' },
    { src: '/2.jpg', alt: 'Cape Showcase 2' },
    { src: '/3.jpg', alt: 'Cape Showcase 3' },
    { src: '/4.jpg', alt: 'Cape Showcase 4' },
    { src: '/5.jpg', alt: 'Cape Showcase 5' },
    { src: '/6.jpg', alt: 'Cape Showcase 6' },
    { src: '/7.jpg', alt: 'Cape Showcase 7' },
  ]

  return (
    <section id="work" className="portfolio-section">
      <div className="portfolio-header">
        <span className="section-label">SELECTED WORKS // DOME GALLERY</span>
        <h2 className="portfolio-title">HIGH CONCEPT 3D SPHERE</h2>
      </div>

      <div className="dome-gallery-container">
        <DomeGallery
          images={images}
          fit={0.85}
          minRadius={260}
          maxVerticalRotationDeg={0}
          segments={34}
          dragDampening={2}
          openedImageWidth={null}
          openedImageHeight={null}
          grayscale
          overlayBlurColor="var(--black)"
        />
      </div>
    </section>
  )
}
