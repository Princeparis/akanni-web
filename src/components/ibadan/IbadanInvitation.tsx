import Image from 'next/image'
import Link from '@/components/RayLink'
import './invitation.css'
import { chapters } from './folds/edition'

const previewTimeline = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'rayab-mapo-walk'
const timelineHref = '/ibadan?edition=timeline'
const entries = [
  { id: 'origins', label: 'The origins', poster: 'origins-0' },
  { id: 'mapo', label: 'Mapo Hall', poster: 'mapo-5' },
  { id: 'wntv', label: 'The first broadcast', poster: 'wntv-0' },
  { id: 'water', label: 'Where rain goes', poster: 'water-0' },
] as const

export default function IbadanInvitation() {
  if (previewTimeline) return <TimelineInvitation />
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

function TimelineInvitation() {
  return (
    <section className="ibadan-invitation ibadan-invitation--timeline" aria-labelledby="ibadan-invitation-title">
      <div className="ibadan-invitation-still">
        <Image src="/ibadan/folds/cover-0.webp" alt="" fill unoptimized sizes="100vw" />
      </div>
      <div className="ibadan-invitation-copy">
        <span>RAYAB / INTERACTIVE HISTORY / 18 CHAPTERS</span>
        <h2 id="ibadan-invitation-title">A city in<br /><em>the folds.</em></h2>
        <p>Cross Ibadan through time. Follow the city from its earliest accounts to the streets, voices and landmarks that shaped it.</p>
        <Link href={timelineHref}>Enter the timeline <b aria-hidden="true">↗</b></Link>
      </div>
      <nav className="ibadan-invitation-index" aria-label="Jump to a moment in Ibadan history">
        {entries.map((entry) => {
          const chapter = chapters.find(({ id }) => id === entry.id)
          if (!chapter) return null
          return (
            <Link key={entry.id} href={timelineHref + '&chapter=' + entry.id}>
              <div className="ibadan-invitation-frame">
                <Image src={'/ibadan/folds/' + entry.poster + '.webp'} alt="" fill unoptimized sizes="(max-width: 690px) 44vw, 21vw" />
                <span>{String(chapter.order).padStart(2, '0')}</span>
              </div>
              <strong>{entry.label}</strong>
              <small>{chapter.dateLabel}</small>
            </Link>
          )
        })}
      </nav>
    </section>
  )
}
