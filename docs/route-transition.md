# Matched Frame

The transition connects actual routes, not a separate loader or an ornamental
cover. Unrelated pages overprint for 460 ms on desktop / 360 ms on phones.
The outgoing page stays fully opaque under the incoming layer; there is no
blank or cutout between them. Header registration is independent, without
altering its SVG identity or animation.

When a visible, loaded project image has a matching case cover, the browser
carries the original image between those two real positions. Supported
sources are the homepage selected-work deck, the portfolio grid and the
next-project image. A cold or unavailable cover falls back to the normal
page splice instead of holding up navigation: the cover has at most 170 ms
to decode after the destination route commits. The route watchdog caps
slow transitions at 1.2 seconds and releases the original page immediately
on Escape. There is no further animated delay on reduced motion, hash
navigation, unsupported browsers, or browser history. History remains native
and the keyboard focus moves to the destination main after a forward link turn.

**References, not copied choreography:** [Emotion Agency’s shared asset
continuity](https://tympanus.net/codrops/2026/12/18/emotion-agency/) and its
[Awwwards project](https://www.awwwards.com/sites/emotion-agency-1);
[The Lookback’s route-specific image handoffs](https://tympanus.net/codrops/2026/03/03/the-lookback-a-digital-capsule-for-better-off-studios-creative-past/);
[MERSI’s registration of a cover with its case study](https://tympanus.net/codrops/2026/07/27/between-print-and-digital-the-making-of-mersis-website/).
