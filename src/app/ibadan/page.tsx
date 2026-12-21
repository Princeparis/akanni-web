import type { Metadata } from 'next'
import Walk from '@/components/ibadan/walk/Walk'
import Folds from '@/components/ibadan/folds/Folds'
import { chapterFor } from '@/components/ibadan/folds/edition'

export const metadata: Metadata = {
  title: 'Ìbàdàn / A City in the Folds',
  description:
    'Unfold the history of Ìbàdàn, from an earlier ridge to a city remade by cloth, public voices and water.',
  robots: { index: false, follow: true },
}

export default async function IbadanPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { chapter, view, edition, from } = await searchParams
  const preview =
    process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'rayab-mapo-walk'
  const local = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'development'
  if (edition === 'walk')
    return <Walk returnToTimeline={from === 'timeline' && (preview || local)} />
  const timeline = (edition === 'timeline' && (local || preview)) || (preview && !edition)
  return (
    <Folds
      initialChapter={chapterFor(typeof chapter === 'string' ? chapter : undefined)?.id}
      timeline={timeline}
      initialRead={view === 'read'}
    />
  )
}
