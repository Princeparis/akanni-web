# Rayab / editorial registration
Private preview. Production remains unchanged until the owner approves a release.

## Composition
The homepage opens with a typography-first asymmetric spread, with the actual portrait film framed independently. The selected-work deck is retained. The biography uses a light paper/ink inversion, capabilities use an indexed dark folio, and the career list changes scale and alignment to create deliberate pacing. The visual journal uses a contact sheet and the contact form uses registration details and a fixed control hierarchy with the same existing submission implementation.

## Motion and control
Use the existing GSAP and Lenis integration. A single entrance sequence describes the hero's type, image and supporting copy. A small scroll-linked film movement is desktop-only. Content is readable across route changes and when reduced motion is preferred. Shared links retain consistent geometry; outside the approved work deck, only the arrow responds to the pointer. The route transition implementation itself is unchanged.

## Creative research (principles, not copied layouts or assets)
- Stefan Vitasović's [portfolio case study](https://tympanus.net/codrops/2025/03/05/case-study-stefan-vitasovic-portfolio-2025/): asymmetric Swiss alignment and negative space.
- [Inside Bisous](https://tympanus.net/codrops/2026/06/29/inside-bisous-designing-an-editorial-experience-for-cinematic-cgi/): a shared composition grid and contrast between editorial and technical voices.
- [Au-rel.io](https://tympanus.net/codrops/2026/11/09/au-rel-io/): framing, rhythmic reveals and stable spatial context for work.
- [Pell Mell](https://tympanus.net/codrops/2026/03/27/pell-mell-crafting-a-visual-exploration-platform-with-editorial-rhythm/): editorial visual pacing, not decorative widgets.
- [Awwwards Mobile Excellence](https://www.awwwards.com/mobile-excellence-guidelines.pdf): readable type, touch targets, page weight and visible calls to action.

Image and type motion should settle to a stable composition, not compete with the page transition. No extra render loop or mandatory WebGL is introduced on the homepage.

The [MERSI Awwwards site](https://www.awwwards.com/sites/mersi) and its creator's [Codrops case study](https://tympanus.net/codrops/2026/07/27/between-print-and-digital-the-making-of-mersis-website/) guided the portfolio case rhythm and preserving the existing matched cover handoff. The gallery uses a separate labeled laboratory for AI-generated works, so the archive never presents generated art as original photographs.
