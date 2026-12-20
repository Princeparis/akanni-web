import Image from 'next/image'
import Link from '@/components/RayLink'
import './invitation.css'

export default function IbadanInvitation() {
  return (
    <section className="ibadan-invitation" aria-labelledby="ibadan-invitation-title">
      <div className="ibadan-invitation-still">
        <Image
          src="/ibadan/film/arrival.jpg"
          alt="Interpretive illustration of a woman carrying a clay vessel towards a hillside settlement"
          fill
          unoptimized
          sizes="100vw"
        />
        <span>INTERPRETIVE STILL / 001</span>
      </div>
      <div className="ibadan-invitation-copy">
        <span>RAYAB / FIELD FILMS / ÌBÀDÀN</span>
        <h2 id="ibadan-invitation-title">
          What a city
          <br />
          <em>carries.</em>
        </h2>
        <p>An illustrated web film about the things, the work and the people that made Ibadan.</p>
        <Link href="/ibadan">
          Watch the film <b aria-hidden="true">↗</b>
        </Link>
      </div>
    </section>
  )
}
