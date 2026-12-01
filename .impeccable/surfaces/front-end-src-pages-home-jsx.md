---
version: 1
slug: "front-end-src-pages-home-jsx"
primary_target: "front-end/src/pages/Home.jsx"
related_targets: ["front-end/src/pages/Menu.jsx","front-end/src/layout/AppShell.jsx"]
---

Scope: the whole NU Dining app shell and its everyday surfaces (Today, Menu, dish sheet, Feed, Plan, Ratings). Visitor mode: Operate.
Audience and job: Northeastern students on phones deciding where and what to eat now, later today, or in line. Proof/content: live DineOnCampus menus and hours, campus scores, student posts and photos.
Constraints: PRODUCT.md truth rules; WCAG AA; 44px targets; the stock photos are labelled for illustration and a student photo replaces them.

## Direction contract
THESIS: Campus as a guide map: each hall is a swelling lobe of flat colour and the menu lives inside it, refusing the grey app with one accent (and the cream warm app) that the category ships.
OWN-WORLD: Pond-blue water ground (#EAF3FA, translated from the source's cream), land green #8ED462 (Stetson East), coral #FF705D (International Village), lilac #D9B8FF (60 Belvidere), sun-yellow #F5E211 capsules, ink #22251F; white cards with a 1.5px ink outline; real food photos cropped into blob lobes; Bricolage Grotesque (96% width, -0.02em) for display and Archivo for text. Amended 2026-11-30: the user asked for characterful "special fonts ... attractive and vibrant like most websites", which the brief ranks above the source's one-grotesk rule.
STORY: The visitor sees which hall's lobe is open now, what's in it, and taps a dish; photos, scores and the feed make it feel like campus is there with them.
FIRST VIEWPORT: Today: the lead (open) hall as a full-bleed land band that swells off both sides, coast at its foot, lead dish photo breaking the coast with the hall name in display type and a yellow status capsule; the top pick photo sits inside the lobe; below, the other halls as smaller lobe cards; the bottom nav is a capsule bar with the active item in a green disc.
FORM: aww2-zoo-gardens-guide-map challenger (won by user choice over grounded #3 Haymarket market stall); seed:e557dcbfa529200f.
Signature interaction: switching hall morphs the lobe's coastline (SVG path) and recolours it in 0.4s with one overshoot.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
