import type { Metadata } from 'next'
import ArchiveExperience from '@/components/ibadan/ArchiveExperience'

export const metadata: Metadata = {
  title: 'Ibadan: A City Made and Remade',
  description:
    'A spatial history of Ibadan through people, places and consequences. Six acts, eighteen chapters and original interactive 3D dioramas by Rayab.',
  robots: { index: false, follow: true },
}

export default function IbadanPage() {
  return <ArchiveExperience />
}
