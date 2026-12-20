# Ibadan: A City Made and Remade

The current route is the [What a City Carries film](#what-a-city-carries). Earlier spatial editions are documented below for technical history and are not exposed as alternate experiences.

A full-viewport Next.js experience at `/ibadan`, organised as six acts and eighteen chronological chapters. The history and source register come from the [owner's supplied brief](research/ibadan-history-brief.md). The visible world is an interpretive 3D hillside city, with detailed surface-based particle models for individual object and portrait studies.

## Experience

The homepage invitation pairs an editorial wordmark with a four-stop atlas. Choosing a stop previews its study and changes the chapter link. That link enters the selected story directly; the standalone cover offers atmosphere, a text edition and user-initiated browser fullscreen. The experience fills the viewport even without the native fullscreen API.

Each chapter has a dominant date, a clear reading column and a separate object display. An eighteen-stop timeline exposes the complete chronology. Visitors can jump by date, use previous/next or arrow keys, open the six-act index, and scrub the mobile timeline. Index and source drawers scroll natively, independently of Lenis. The existing global menu's wheel/touch scrolling fix remains intact.

The gallery has fourteen detailed particle models: talking drum, carried vessel, commander portrait, blade, open book, Efunsetan portrait, document, steam locomotive, Mapo Hall, television receiver, composite artist, Cocoa House/cocoa pod, modern civic grouping and water/vessel. The models are sampled by triangle area, with extra density on facial surfaces. Only point sprites write visible colour; an invisible depth pass keeps far-side particles from showing through faces. Presentation plinths are excluded. The camera does not continually orbit. Objects enter/leave directionally; reduced motion composes them immediately. Visitors can drag to turn an object or use inspect/rotate/reset controls.

On desktop, the story and city controls sit in distinct areas of the stage. On phones the city and its controls sit above the reading panel. Native scrolling keeps longer narratives and all viewpoint/source actions available on short screens. The source panel, people panel and complete text edition remain available without 3D or audio.

## Models and history

The human facial geometry is built from explicitly CC0 MakeHuman graphical assets. No MakeHuman application source is imported. An original offline Python builder produces two local GLB heads, each with more than 30,000 triangles. Clothes, accessories, objects and architectural forms are original source meshes. They are sampled into 120,000 points on desktop or 65,000 on mobile; lightweight previews render the same particle models.

**Oluyole and Efunsetan are interpretive portrait studies, not authenticated likenesses.** The modern artist is a composite, not a named Mbari participant. Model and costume limits are stated in inspection and evidence panels. Objects are illustrative; architecture is not a measured survey. The script does not invent historical quotes, signatures, eyewitness accounts or precise earlier founding dates.

Source S01–S23 access and consultation limits remain in `src/data/ibadan-sources.ts`. The content distinguishes earlier traditions from c.1829, the 1886 settlement from the war's broader end by 1893, university founding from autonomy, and Cocoa House completion from commissioning. WNTV uses 31 October 1959 without an unqualified continental-priority claim. Mapo and modern Bodija are kept in the correct periods.

See [the 3D research and production decisions](research/ibadan-3d-direction.md), [asset provenance](ibadan-asset-plan.md) and [source input hashes](research/ibadan-model-sources.json).

## Audio and access

Atmosphere is original Web Audio synthesis, available after an explicit gesture, independently mutable, suspended when hidden and disposed on exit. Optional narration is the browser's modern Speech Synthesis reading, preferring an installed Nigerian English voice, followed by other available African English voices. Device availability and pronunciation vary. The transcript is always available; no prerecorded or archival African narration is claimed. Earlier testing of a free speech service was blocked by the cloud proxy, so no generated recording is shipped.

The renderer uses bounded pixel ratios, normal-based particle shading and a four-cloud buffer cache. It renders on demand, stops when hidden or replaced by the text edition, and disposes resources on leaving. Graphics creation and lost-context failures preserve the complete text journey and retry option. Optional portrait files load only on inspection; a failed portrait retains the illustrated study, city, and reader. Fullscreen denial never blocks entry.

The ten playground projects, contact delivery, email templates and the homepage selected-work section are unchanged by this revision.

## Spatial atlas redesign

The normal spatial edition now moves one camera through a continuous, interpretive hillside cityscape. Terrain, clustered rooflines and a route provide visual scale across all six acts. This is a designed landscape, not a historically measured geographic or architectural reconstruction. Historical claims, timelines, source panels and the text edition retain the original data. The fourteen detailed particle models are presented on demand in **Inspect the model**, where the existing rotation and focus controls remain available.

The shared Atlas opening replaces the homepage title-only transition and the particle loading label. Its milestones follow module/asset/scene readiness; it has a direct text alternative rather than asking visitors to wait indefinitely. Reduced-motion users bypass the animated threshold. World rendering uses instancing, a smaller mobile geometry budget and the existing render-on-demand lifecycle.

## Field Atlas interaction update

The portfolio invitation is a responsive diagram of time, not geography. Its four
keyboard- and touch-operable stops preview existing interpretation and link to a
valid chapter, which opens quietly even when no portfolio session is present.
The dedicated spatial edition exposes drag, turn and recenter for the city itself;
the study image and title make entering its inspection mode a distinct action.
All 18 chapters, the source notes and the standalone reader remain available.
The diagram and city are interpretive, not surveyed geography.

References used for interaction and composition, not copied assets:

- [Codrops / San Rita](https://tympanus.net/codrops/2026/03/24/digital-craft-wild-soul-building-san-ritas-topographic-web-experience/): contour-led discovery, meaningful drag and a low-weight entry layer.
- [Codrops / The Spark](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/): establish the story and action before technical spectacle.
- [Awwwards / Mouthful of Dust](https://www.awwwards.com/sites/mouthful-of-dust): a historical subject presented as a cinematic world with multiple perspectives.
- [Awwwards / Resn VanMoof case study](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=9): separate the dominant scene from short, explicit interaction prompts.
- [University of Ibadan repository](https://repository.ui.edu.ng/server/api/core/bitstreams/d80ebce0-0b05-4f93-bad1-621157fd1acf/content#page=26): context for the conventional 1829 date and early settlement around hills and valleys. The experience's evidence panel remains the canonical, qualified historical account.

## The Living Archive replacement

The /ibadan route now opens The Living Archive. It replaces the single shared hillside and particle-inspection interface; there is no legacy experience toggle. Chapter-led dioramas use the 16 existing narrative forms, including courtyard, rail corridor, Mapo civic hill, broadcast mast, public campus, tower and water. Each chapter chooses its own scene using original procedural geometry, passes the visitor to three deliberate viewpoints, and exposes compositional orbit without making camera controls the story. The original chronology, narrations, claims, source access limits and uncertainties remain accessible from the index, evidence drawer and 18-chapter reader. The standalone experience keeps its URL, and chapter choices add reversible native history entries.

Mapo Hall uses an original interpretive façade and deliberately opposed views. The Northwestern University Duckworth finding aid (1955–1960) and the Smithsonian Pemberton record (1972) are linked and clearly dated as later interpretation, not imagery of the 1929 commissioning. No archival image is copied, loaded or embedded. The 3D sets are not surveyed models or authenticated reconstructions.

Art direction and engineering references: [Mouthful of Dust](https://www.awwwards.com/sites/mouthful-of-dust) for viewpoints through a historical subject; [The Spark](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) for authored framing as narrative; [San Rita](https://tympanus.net/codrops/2026/03/24/digital-craft-wild-soul-building-san-ritas-topographic-web-experience/) for terrain as editorial texture. No UI, geometry, music or assets were copied from these references.

WebGL code is loaded after entry, with no runtime model downloads, capped pixel ratio, on-demand rendering and complete disposal. If scene loading or context creation fails, an illustrated chapter remains usable. The reader, keyboard/touch buttons, reduced motion and sound-off default do not require WebGL.

## What a City Carries

The /ibadan route is now one scroll-led web film in five movements. The replacement does not expose a chapter dashboard, diorama switcher or free-orbit world. An imagined vessel in the arrival plate returns through the market, then the framing turns to what civic power could see from Mapo, what television could carry beyond the studio, and what the present city still carries. Longer research remains in the eighteen-chapter reader and sourced notes, separate from the main film so the story has room.

Six original AI-assisted illustrations are included as compressed JPEGs. Foreground masks and CSS perspective layers move at independently bounded rates. This is cinematic 2.5D, not archaeological reconstruction or free-orbit 3D. The full story is static with reduced motion or no JavaScript, and never needs WebGL, autoplay, or recorded speech. The Mapo scene deliberately cuts between separate street-level and veranda illustrations; archival viewpoint links remain available, dated distinctly, and no archival photographs are embedded.

Design references: [Mouthful of Dust](https://www.awwwards.com/sites/mouthful-of-dust) for allowing historical evidence to change a viewpoint, and [The Spark on Codrops](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) for letting a recurring motif organize a scroll-driven film. No source photographs or site assets were copied into the artwork.

## What the Hill Can See · Mapo 3D proof

This preview replaces the film at /ibadan with a single, real-time Mapo Hall study.
It does not claim to finish the complete 18-chapter 3D experience. There are
three authored views in one continuous world: the approach at street level,
the shaded veranda, and the city seen from the balustrade. The camera climbs
the modeled stair rather than dissolving between cards. The shift from direct
light to column shadows and then to distant dusty hills supports the story:
a colonial civic building could dominate the view, but the view did not show
the work of everyone below. No fictional eyewitness, modern statue, tower or
costume is presented as documentary fact.

The procedural architecture follows the raised terrace, deep portico and arched
wings visible in the [front photograph](https://commons.wikimedia.org/wiki/File:Front_view_of_Mapo_hall,_Ibadan.jpg)
and discussed in the [University of Greenwich repository's cooling study](https://gala.gre.ac.uk/id/eprint/36748/6/36748_ADEWUMI_Passive_cooling_consideration.pdf#page=4).
The view outward is informed by the later records of [Duckworth](https://findingaids.library.northwestern.edu/repositories/4/archival_objects/639648)
and [Pemberton](https://africa.si.edu/archives/object/sova-eepa-2014-003-ref3013).
The 3D world is illustrative, not surveyed or a reconstruction of 1929. None
of the archival photographs were copied into the site. [The Spark](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/)
was a design reference for an authored camera journey, not a source of assets.

The scene is built from original geometry and procedural textures, with baked
static shadow updates, instanced roofs, atmospheric haze and a narrow layer of
world-space dust. Camera beats can be selected by keyboard or touch. Reduced
motion jumps to settled views and stops atmospheric animation; WebGL-disabled
visits retain the copy, stills and source archive. The original 18 chapters
are linked in one archive, including direct chapter query links and source
records for non-featured chapters such as Cocoa House.
