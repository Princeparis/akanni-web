# Rayab: Contact Print

The first pass put the Rayab icon inside a generic construction grid. This version treats the first visit as a short title sequence about the work and its maker. It uses the untouched brand vectors, the same portrait as the live homepage hero, and two existing project images (FXApp and Pulsate). The palette now starts with the portfolio’s graphite surface, warm off-white lettering and its existing lime accent. The warm paper in the first release was a photography reference, but the light-to-dark jump made the introduction feel like a separate site. The print treatment now comes from registration, grain, crop and exposure instead of the sheet color. The original logo stays untouched; Neue Machina handles the small labels, and Neue Montreal italic echoes the editorial captions of the portfolio.

- **Feed:** two small prints move onto graphite contact stock while the portrait develops from a tight monochrome crop. The paper and image are balanced horizontally on desktop and stacked on portrait phones.
- **Register:** the original wordmark first prints slightly out of register, then sharpens into its exact silhouette across the paper and image. The lime registration pass fades back to a clean, off-white impression without altering the logo curves.
- **Transfer:** color returns through the portrait, the editorial layers dissolve and the underlying page begins before the transition ends. It is not a geometric wipe.
- **Echo:** the header icon makes a short index movement and the footer gets a slower press pass.

## Source decisions

- [Igloo Inc (Awwwards)](https://www.awwwards.com/sites/igloo-inc): open on a composed world, not a generic utility screen. Do not copy its WebGL surface or use additional GPU rendering.
- [Brandon Yasin (Awwwards)](https://www.awwwards.com/sites/brandon-yasin) and [the build notes (Codrops)](https://tympanus.net/codrops/2026/11/04/brandon-yasin-portfolio/): borrow the relationship between physical print and digital timing, and let the page work be the reveal. Do not borrow the curtain.
- [Dondre Green (Awwwards)](https://www.awwwards.com/sites/dondre-green) and [the build notes (Codrops)](https://tympanus.net/codrops/2025/01/07/case-study-dondre-green/): let the maker's footage and type establish identity rather than relying on a progress number; no random-letters grid here.
- [The developer's Image Trail Intro (Codrops)](https://tympanus.net/codrops/2022/05/03/image-trail-animation-for-an-intro/): use image arrival and scale to support a compositional change. Here there are only two images and they remain readable.
- [Movie titles on Pinterest](https://guide.pinterest.com/design/movie-with-title/): build a title-card hierarchy first; treat motion as the cut between compositions.

No new external requests, dependency, video, WebGL, or simulated loading progress. The optional portfolio images already exist on the site, and the photo request is shared with the hero. A missing image does not delay access. The sequence finishes in about 2.48 seconds after hydration, with a 2.8-second fallback, and never replays on internal navigation. Deep links, standalone experiences (including Ibadan), reduced motion, and JavaScript-disabled visits bypass it. Skip and Escape return focus to main content.

## First paint

A tiny parser-time check starts a dark cover before the server-rendered site can paint. Hydration carries that state into the animated plate. The site is revealed only during the exit, and is not interactive underneath the intro. If React misses the short first-paint budget, the cover releases and the animation does not pop up late. No JavaScript, session replays, deep links, standalone experiences and reduced motion never opt in.

[Meet Your Legend](https://tympanus.net/codrops/2025/07/17/designing-momentum-the-story-behind-meet-your-legend/) carries the same brand shape from prelude into headlines; [24/7 Artists](https://tympanus.net/codrops/2025/04/16/case-study-24-7-artists/) uses a dark opening that feels like an extension of the site rather than a utility screen. Rayab borrows those principles, not their effects.

## SVG choreography

**Header · Index.** A narrow lime impression slips across the original icon while the lower tile pivots away and lands. The fine offset outline makes the move readable even when the icon is small. It plays once on arrival after the title sequence and can be replayed with pointer hover or keyboard focus. Touch devices get the arrival gesture without a fake hover state; the whole link still goes home.

**Footer · Press.** The original wordmark appears as a fine plate, a single ribbon of olive transfer ink rolls through its letters, and the solid ink follows behind. The last frame is the untouched black wordmark, with no loop or permanent ghost. The observer fires once when the logo enters the viewport. Both surfaces retain their static original SVGs under reduced motion.


## Film Splice: navigation

Contact Print holds its developed picture and original wordmark briefly before the
transfer. The entrance still starts before the portfolio paints. There is no
progress counter or artificial wait for asset downloads, and Skip and Escape are
available throughout the animation.

Film Splice takes the two sides of a 35 mm editorial splice as its structure:
the previous page is a receding monochrome frame, the destination is an
incoming print with its own index, and a brief lime registration line makes the
cut legible. It uses Rayab's original mark, existing work imagery and graphite
rather than a stock transition asset or new shader. On a ready route, the cut
takes about 0.9 seconds; a bounded cover prevents a network wait from trapping
the visitor. Reduced motion, same-page anchors, browser history, external links
and native open-in-new-tab gestures keep their ordinary behavior. Ibadan's
standalone entry owns its own story transition, so the two introductions never
stack.

Design references: [Design Embraced on Codrops](https://tympanus.net/codrops/2024/03/21/case-study-design-embraced-portfolio-2024/)
for a continuous stage across routes, [The Lookback on Codrops](https://tympanus.net/codrops/2026/03/03/the-lookback-a-digital-capsule-for-better-off-studios-creative-past/)
for a transition tied to the content, [Awwwards' performance guide](https://www.awwwards.org/brainfood-mobile-performance-vol3.pdf#page=34)
for continuity without an indefinite network gate, and
[Pinterest's film-title collection](https://guide.pinterest.com/design/movie-with-title/)
for the graphic hierarchy and rhythm of the brief title card.
