import Image from 'next/image'
import Link from '@/components/RayLink'
import './invitation.css'

export default function IbadanInvitation() {
  return (
    <section className="ibadan-invitation" aria-labelledby="ibadan-invitation-title">
      <div className="ibadan-invitation-still">
        <Image
          src="/ibadan/folds/cover-0.webp"
          alt="Original 3D interpretation of indigo cloth suspended above the roofs of Ibadan"
          fill
          unoptimized
          sizes="100vw"
        />
        <span>FIELD NOTES / 01</span>
      </div>
      <div className="ibadan-invitation-copy">
        <span>RAYAB / IMMERSIVE EDITION / ÌBÀDÀN</span>
        <h2 id="ibadan-invitation-title">
          A city in
          <br />
          <em>the folds.</em>
        </h2>
        <p>Unfold 18 chapters of Ìbàdàn through cloth, architecture, public voices and water.</p>
        <Link href="/ibadan">
          Lift the hem <b aria-hidden="true">↗</b>
        </Link>
      </div>
    </section>
  )
}
