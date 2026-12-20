import Image from 'next/image'
import Link from '@/components/RayLink'
import './invitation.css'

export default function IbadanInvitation() {
  return (
    <section className="ibadan-invitation" aria-labelledby="ibadan-invitation-title">
      <div className="ibadan-invitation-still">
        <Image
          src="/ibadan/film/mapo-street.jpg"
          alt="Interpretive illustration of Mapo Hall from street level"
          fill
          unoptimized
          sizes="100vw"
        />
        <span>INTERPRETIVE STILL / 001</span>
      </div>
      <div className="ibadan-invitation-copy">
        <span>RAYAB / FIELD FILMS / ÌBÀDÀN</span>
        <h2 id="ibadan-invitation-title">
          What the hill
          <br />
          <em>can see.</em>
        </h2>
        <p>A real-time 3D study of Mapo Hall and the city it overlooks.</p>
        <Link href="/ibadan">
          Enter the scene <b aria-hidden="true">↗</b>
        </Link>
      </div>
    </section>
  )
}
