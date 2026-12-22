import type { Metadata } from 'next'
import Gallery from '@/components/Gallery'
import { galleryImages } from '@/data/gallery'
import './journal.css'

export const metadata: Metadata = {
  title: 'Visual diary',
  description: 'A curated index of portraits, material studies and image experiments by Rayab.',
}

export default function GalleryPage() {
  return (
    <main id="main" className="journal">
      <header className="journal-head">
        <div className="journal-index"><span>Rayab® / Image practice</span><span>Vol. 01 / {galleryImages.length} plates</span></div>
        <h1>Visual <em>diary.</em></h1>
        <div className="journal-deck">
          <p>Portraits, materials and experiments in how a surface can hold a mood.</p>
          <a href="#contact-sheet">View the contact sheet <span aria-hidden="true">↓</span></a>
        </div>
      </header>
      <Gallery />
    </main>
  )
}
