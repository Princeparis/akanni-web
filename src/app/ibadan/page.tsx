import type { Metadata } from 'next'
import MapoExperience from '@/components/ibadan/mapo/MapoExperience'

export const metadata: Metadata = {
  title: 'What the Hill Can See · Ibadan',
  description: 'A real-time 3D study of Mapo Hall, its veranda, and the city below.',
  robots: { index: false, follow: true },
}

export default function IbadanPage() {
  return <MapoExperience />
}
