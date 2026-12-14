import Hero from '../sections/Hero'
import TickerSection from '../sections/TickerSection'
import ProofSection from '../sections/ProofSection'
import InteractiveMetrics from '../components/InteractiveMetrics'
import ServicesSection from '../sections/ServicesSection'
import PhilosophySection from '../sections/PhilosophySection'
import ProcessSection from '../sections/ProcessSection'
import CaseStudiesSection from '../sections/CaseStudiesSection'
import CTASection from '../sections/CTASection'
import RotatingText from '../components/RotatingText'

export default function HomePage({ onBookClick }) {
  return (
    <>
      <Hero onBookClick={onBookClick} />
      <TickerSection />
      <ProofSection />
      <InteractiveMetrics onBookClick={onBookClick} />
      <ServicesSection onBookClick={onBookClick} />
      <PhilosophySection onBookClick={onBookClick} />
      <ProcessSection />
      <CaseStudiesSection />

      <section className="rotating-interstitial" style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 'clamp(4rem, 8vw, 8rem) 1.5rem',
        background: 'var(--beige-card)',
        color: 'var(--olive-primary)',
        borderTop: '1.5px solid var(--olive-border)',
        borderBottom: '1.5px solid var(--olive-border)'
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '1.5rem',
          fontSize: 'clamp(2rem, 4.5vw, 5.5rem)',
          fontWeight: 'bold',
          fontFamily: 'var(--font-display)',
          textTransform: 'uppercase',
          lineHeight: '1'
        }}>
          <span>LEARN.</span>
          <RotatingText
            texts={['CYBER FOUNDATIONS', 'SECURITY OPERATIONS', 'RISK & COMPLIANCE', 'APPLICATION SECURITY', 'CLOUD SECURITY', 'THREAT INTELLIGENCE']}
            mainClassName="overflow-hidden justify-center"
            style={{
              backgroundColor: 'var(--olive-primary)',
              color: 'var(--beige-bg)',
              padding: '0.5rem 2rem',
              borderRadius: '100vw',
              lineHeight: '1'
            }}
            staggerFrom="random"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-120%" }}
            staggerDuration={0.015}
            splitLevelClassName="overflow-hidden pb-1"
            transition={{ type: "spring", damping: 30, stiffness: 400 }}
            rotationInterval={2500}
            splitBy="characters"
            auto
            loop
          />
          <span>BUILD.</span>
        </div>
      </section>

      <CTASection onBookClick={onBookClick} />
    </>
  )
}
