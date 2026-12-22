import type { Metadata } from 'next'
import ProjectGrid from '@/components/ProjectGrid'
import Reveal from '@/components/Reveal'
import '../interior-editorial.css'
export const metadata: Metadata = {
  title: 'Selected work',
  description: 'Product design, brand identities, and websites by Yusuff Ridwan Akanni.',
}
export default function Portfolio() {
  return (
    <main id="main" className="interior-editorial archive-editorial">
      <div className="page-intro">
        <div className="editorial-rail"><span className="eyebrow">Index 01 / Selected work</span><span className="eyebrow">Archive / Vol. I</span></div>
        <Reveal className="editorial-hero-copy"><h1>Ideas, out<br/><em>in the world.</em></h1></Reveal>
        <div className="editorial-hero-aside">
          <span className="editorial-big-index" aria-hidden="true">07<span> / works</span></span>
          <p>A selection of products, identities, and digital experiences. Independent thinking. Collaborative making.</p>
        </div>
      </div>
      <section className="archive-section" aria-label="Project archive">
        <ProjectGrid archive />
      </section>
    </main>
  )
}
