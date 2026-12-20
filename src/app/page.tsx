import Image from 'next/image'
import Hero from '@/components/Hero'
import SelectedWork from '@/components/SelectedWork'
import About from '@/components/About'
import Reveal from '@/components/Reveal'
import MagneticLink from '@/components/MagneticLink'
import RayLink from '@/components/RayLink'
import { Asterisk } from '@/components/Icons'
import IbadanInvitation from '@/components/ibadan/IbadanInvitation'

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <div
        className="discipline-strip"
        aria-label="Designer, developer, AI explorer, creative thinker"
      >
        <span>Design with intention.</span>
        <Asterisk />
        <span>Build with curiosity.</span>
        <Asterisk />
        <span>Make it matter.</span>
        <Asterisk />
      </div>
      <SelectedWork />
      <About />
      <IbadanInvitation />
      <section className="visual-teaser section-pad">
        <span className="eyebrow">An eye for the unexpected</span>
        <Reveal>
          <h2>
            Always looking.
            <br />
            <span className="outline-text">Always making.</span>
          </h2>
        </Reveal>
        <div className="visual-teaser-images">
          {[4, 8, 11].map((number, i) => (
            <RayLink
              key={number}
              href="/gallery"
              aria-label={`Explore visual diary, image ${i + 1}`}
            >
              <Image
                width={500}
                height={600}
                sizes="(max-width: 760px) 50vw, 33vw"
                src={`/assets/img${number}.jpeg`}
                alt="Photography from Akanni’s visual diary"
              />
            </RayLink>
          ))}
        </div>
        <div className="visual-teaser-bottom">
          <p>
            A few frames from the world through my eyes.
            <br />
            Photography, experiments, and creative detours.
          </p>
          <MagneticLink href="/gallery">Open the visual diary</MagneticLink>
        </div>
      </section>
    </main>
  )
}
