import type { Metadata } from 'next'
import Playground from '@/components/Playground'
import Reveal from '@/components/Reveal'
import '../interior-editorial.css'
export const metadata: Metadata = {
  title: 'Playground',
  description: 'A space for interaction, curiosity, and creative experiments.',
}
export default function PlaygroundPage() {
  return (
    <main id="main" className="interior-editorial playground-editorial">
      <div className="page-intro">
        <div className="editorial-rail"><span className="eyebrow">Index 02 / A little room for curiosity</span><span className="eyebrow">Open studio</span></div>
        <Reveal className="editorial-hero-copy"><h1>Serious about<br/><em>play.</em></h1></Reveal>
        <div className="editorial-hero-aside">
          <span className="editorial-big-index" aria-hidden="true">10<span> / studies</span></span>
          <p>Useful tools. Unexpected interactions. From a precise little calculator to a sculpture you can shape, light you can bend, and words you can pull into the wind. Ten independent projects, made to be used.</p>
        </div>
      </div>
      <Playground />
    </main>
  )
}
