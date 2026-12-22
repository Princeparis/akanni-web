import Image from 'next/image'
import Hero from '@/components/Hero'
import SelectedWork from '@/components/SelectedWork'
import About from '@/components/About'
import Reveal from '@/components/Reveal'
import MagneticLink from '@/components/MagneticLink'
import RayLink from '@/components/RayLink'
import IbadanInvitation from '@/components/ibadan/IbadanInvitation'

export default function Home() {
  return (
    <main id="main" className="home-editorial">
      <Hero />
      <SelectedWork />
      <About />
      <IbadanInvitation />
      <section className="visual-teaser editorial-journal section-pad" aria-labelledby="journal-title">
        <div className="editorial-journal-header">
          <span className="eyebrow">04 / Visual journal</span>
          <Reveal>
            <h2 id="journal-title">An eye for<br /><em>the unexpected.</em></h2>
          </Reveal>
          <div className="editorial-journal-note">
            <p>Photography, experiments and creative detours. A record of looking closely.</p>
            <MagneticLink href="/gallery">Open the visual diary</MagneticLink>
          </div>
        </div>
        <div className="editorial-contact-sheet">
          {[4, 8, 11].map((number, i) => (
            <Reveal key={number} className={'editorial-journal-frame frame-' + (i + 1)} variant="image">
              <RayLink href="/gallery" aria-label={`Explore visual diary, image ${i + 1}`}>
                <div className="editorial-journal-image">
                  <Image width={500} height={600} sizes="(max-width: 760px) 88vw, 40vw" src={`/assets/img${number}.jpeg`} alt="Photography from Akanni’s visual diary" />
                </div>
                <div className="editorial-picture-caption"><span>FRAME / 0{i + 1}</span><span aria-hidden="true">↗</span></div>
              </RayLink>
            </Reveal>
          ))}
          <span className="editorial-journal-mark" aria-hidden="true">LOOK<br />AGAIN<span>.</span></span>
        </div>
      </section>
    </main>
  )
}
