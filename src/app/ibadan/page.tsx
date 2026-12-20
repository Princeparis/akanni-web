import type { Metadata } from 'next'
import IbadanFilm from '@/components/ibadan/IbadanFilm'

export const metadata: Metadata = {
  title: 'What a City Carries · Ibadan',
  description:
    'What a City Carries: a short cinematic web essay in five historical movements, by Rayab.',
  robots: { index: false, follow: true },
}

export default function IbadanPage() {
  return <IbadanFilm />
}
