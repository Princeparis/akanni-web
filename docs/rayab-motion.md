# Rayab: Contact Print

The first pass put the Rayab icon inside a generic construction grid. This version treats the first visit as a short title sequence about the work and its maker. It uses the untouched brand vectors, the same portrait as the live homepage hero, and two existing project images (FXApp and Pulsate). The palette is paper, ink and the existing lime accent.

- **Feed:** two small prints move into the off-white stock while the portrait develops from a tight monochrome crop. The paper and image are balanced horizontally on desktop and stacked on portrait phones.
- **Register:** the original wordmark first prints slightly out of register, then sharpens into its exact silhouette across the paper and image. The type changes ink against the surface, not by altering the logo curves.
- **Transfer:** color returns through the portrait, the editorial layers dissolve and the underlying page begins before the transition ends. It is not a geometric wipe.
- **Echo:** the header icon makes a short index movement and the footer gets a slower press pass.

## Source decisions

- [Igloo Inc (Awwwards)](https://www.awwwards.com/sites/igloo-inc): open on a composed world, not a generic utility screen. Do not copy its WebGL surface or use additional GPU rendering.
- [Brandon Yasin (Awwwards)](https://www.awwwards.com/sites/brandon-yasin) and [the build notes (Codrops)](https://tympanus.net/codrops/2026/11/04/brandon-yasin-portfolio/): borrow the relationship between physical print and digital timing, and let the page work be the reveal. Do not borrow the curtain.
- [Dondre Green (Awwwards)](https://www.awwwards.com/sites/dondre-green) and [the build notes (Codrops)](https://tympanus.net/codrops/2025/01/07/case-study-dondre-green/): let the maker's footage and type establish identity rather than relying on a progress number; no random-letters grid here.
- [The developer's Image Trail Intro (Codrops)](https://tympanus.net/codrops/2022/05/03/image-trail-animation-for-an-intro/): use image arrival and scale to support a compositional change. Here there are only two images and they remain readable.
- [Movie titles on Pinterest](https://guide.pinterest.com/design/movie-with-title/): build a title-card hierarchy first; treat motion as the cut between compositions.

No new external requests, dependency, video, WebGL, or simulated loading progress. The optional portfolio images already exist on the site, and the photo request is shared with the hero. A missing image does not delay access. The sequence finishes in about 1.68 seconds, with a 1.95-second fallback, and never replays on internal navigation. Deep links, standalone experiences (including Ibadan), reduced motion, and JavaScript-disabled visits bypass it. Skip and Escape return focus to main content.

## SVG choreography

**Header · Index.** A narrow lime impression slips across the original icon while the lower tile pivots away and lands. The fine offset outline makes the move readable even when the icon is small. It plays once on arrival after the title sequence and can be replayed with pointer hover or keyboard focus. Touch devices get the arrival gesture without a fake hover state; the whole link still goes home.

**Footer · Press.** The original wordmark appears as a fine plate, a single ribbon of olive transfer ink rolls through its letters, and the solid ink follows behind. The last frame is the untouched black wordmark, with no loop or permanent ghost. The observer fires once when the logo enters the viewport. Both surfaces retain their static original SVGs under reduced motion.
