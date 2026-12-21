# Ìbàdàn on foot: Mapo movement study

This is a private preview of locomotion, not a new production release. It mounts at `/ibadan?edition=walk` only on the preview branch; the existing 18-chapter edition, chapter URLs, and reading links are unchanged. The homepage loader, portfolio navigation and live production are not changed.

- Native reversible scrolling controls an authored path through one scene: street, stair, portico, veranda and reverse view. No scene groups are swapped during traversal.
- Explore starts at the current viewpoint. WASD/arrows, drag-to-look and a tap target on walkable ground use the same scene and camera. The stairs, columns and terrace constrain traversal. Rejoin seeks the closest point on the guided route; it is not a restart.
- The source Mapo geometry and textile are provisional for the movement review, not newly surveyed or reconstructed hero assets. The cloth is an interpretive study; the named and unnamed maker records are separate.
- Static material batching, instanced distance geometry, a static shadow pass, bounded pixel ratios, a lower-resolution mode, and rendering on demand reduce work. Do not infer physical device performance from a software Chromium session. Geometry streaming between complete districts, commissioned Blender art and the cloth/column alignment are later gates, not shipped in this study.
- Runtime metrics are visible on the scene host as `data-position`, `data-calls`, `data-triangles` and sampled moving `data-frame-p95`. The last metric is diagnostic; do not compare SwiftShader numbers to device budgets.
