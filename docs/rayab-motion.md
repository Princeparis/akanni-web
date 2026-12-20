# Rayab motion direction: The Diagonal Cut

The angles and two pieces of the supplied Rayab icon are the animation primitives. The icon appears inside a measured registration frame: soft-white ink, lime accent, near-black field. The accent seats last, and two diagonal panels pull away from the actual page. Portrait phones open top to bottom rather than left to right to preserve the cut across a narrow screen. No logo silhouette was redrawn, and the sequence fetches no new asset.

The header uses one entrance accent and, on pointer hover or keyboard focus, a brief displacement along the cut. The footer brings in the original wordmark letter by letter, left to right, once upon entering view. The mark stays still between those events. No WebGL, video, continuous ticker, or new dependency is part of the intro.

This is a brand bumper, not a progress indicator. It runs for about 1.3 s on the first full entry to the portfolio per tab session, not on in-site navigation or on reload. Hash entry, standalone experiences such as Ibadan, and reduced-motion users go directly to content. Skip and Escape remove it immediately and focus the main content. Without scripting there is no interstitial, and a 1.45 s fallback releases it if its CSS clock fails.

## Reference decisions

- [R—K ’26, via Codrops](https://tympanus.net/codrops/2026/04/07/r-k-26-the-thinking-and-code-behind-a-portfolio-led-by-presence/): make the opening itself the page reveal. Rayab uses its own diagonal instead of R—K's expanding rectangular aperture.
- [Igloo Inc, Awwwards](https://www.awwwards.com/sites/igloo-inc): a reference for treating the entry as a designed scene. Rayab deliberately does not take the WebGL approach.
- [Studio Dumbar: DEMO 2025](https://studiodumbar.com/work/demo-2025): let motion express the identity rather than layer effects on top of it.
- [Pinterest: Best Logo Animations](https://guide.pinterest.com/design/best-logo-animations/): put legibility first; keep the animation brief and stop on the intact mark.
- [Gabriel Contassot's portfolio, via Codrops](https://tympanus.net/codrops/2024/04/24/case-study-gabriel-contassots-portfolio-2024/): a useful comparison for editorial restraint, but the project explicitly uses simulated progress. This implementation has no counter.
