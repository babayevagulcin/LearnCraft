# LearnCraft progress

## Explore

- Added the localized course catalog at `/explore` and `/en/explore`.
- Search, nine filter groups including the price range, sorting and pagination use URL query parameters. The homepage search and category links open the same catalog.
- Existing course cards and local favorite interactions are reused. Catalog fixtures extend the homepage records with sample scheduling and filter metadata.
- Desktop uses a three-column grid with a sidebar. Tablet and mobile use the shared filter drawer with two and one columns respectively.
- Course detail URLs continue to use the localized fallback. Backend, authentication and database integration are outside this phase.

Chrome verified search handoff from the homepage, filter combinations, chip removal, sorting, pagination and browser history, both empty states, and favorites. Checked both languages and themes, drawer keyboard focus, and layouts from 360 to 1440 px.

## Categories

- Added the localized visual directory at `/categories` and `/en/categories`, with a photo-led hero, a three-card featured Bento grid, the twelve-category collection, and an Explore link.
- Centralized category slugs and child IDs in `src/data/categories.ts`. Home and Explore keep their existing category subset. The directory derives counts from the existing sample course catalog.
- Category card links keep the active locale and point to planned detail routes, which use the localized fallback in this phase.

### Category photography

Six new covers were created with the built-in imagegen tool and encoded as WebP under `public/images/categories/`. [UNESCO’s Azerbaijani heritage inventory](https://ich.unesco.org/en/state/azerbaijan-AZ) informed the traditional-arts subject choices.

Shared prompt framing: Photorealistic-natural. Editorial category cover for a handcrafted arts discovery website. [Subject.] Single landscape image, horizontal 3:2 framing, action centered to survive an approximately 16:9 crop. Soft side window light, warm honest neutrals, tactile detail, restrained color and natural shadows, authentic practical craft workspace. Eye-level or close angle appropriate to the scene. No type, logos, watermarks, collage, borders, or UI.

- `woodcraft.webp` — Hands guiding a small gouge along the inside of an unfinished walnut spoon on a scarred wood bench, fine curls of shavings, soft green apron edge.
- `leathercraft.webp` — Hands saddle-stitching a small vegetable-tanned cognac leather cardholder on a wool mat, natural linen thread and a wooden stitching pony.
- `floristry.webp` — Hands arranging cream ranunculus, burgundy stems, and soft foliage in a simple stoneware vessel on a linen-covered florist bench, stems and small shears in frame.
- `calligraphy.webp` — Close-up of a hand with a broad nib practicing loose expressive ink flourishes on ivory paper next to a small dark inkwell and paper offcuts. Abstract study marks only, no legible text.
- `photography.webp` — Hands adjusting an unbranded vintage black-and-silver film camera over a few softly blurred monochrome contact prints on a studio table, one small roll of film nearby.
- `traditional-arts.webp` — Azerbaijani artisan hands working a traditional hand-knotted wool carpet on an upright loom, credible loom warp, small repeating Caucasian geometric medallions in madder red, deep indigo, ivory and muted olive. Focus on the hands tying a knot and the woven texture. Arts process study, no attribution to a specific workshop.


Chrome verified the 12 category links and sample counts in AZ and EN, images in both themes, keyboard navigation to the localized fallback, the closing Explore link, and stationary category arrows. Checked widths of 360, 390, 768, 1024, and 1440 px with the appropriate responsive columns and no horizontal overflow. Reduced Motion and the existing CTA hover behavior passed.

## Category details

- Added one localized `/categories/[slug]` template with category photography, listing and workshop counts, URL-based subcategory selection and sorting, and pagination for training.
- The fixture-backed category data accessor joins the existing listings, workshops, instructors, and related categories by stable IDs. Workshop cards and instructor cards share their homepage markup.
- The Explore CTA carries the active category, subcategory, and sort. Its filters accept the complete directory taxonomy so categories with zero sample courses stay selected.
- Course, workshop, and instructor detail destinations are linked and use the localized fallback until those pages are implemented.

Chrome verified the Ceramics, Painting, Crafts, and Woodcraft pages; category counts and related records; URL-based filtering and sorting; locale changes with active filters; true HTTP 404s; and Explore preselection for populated and empty categories. Checked both themes, shared button hover, Reduced Motion, and widths from 360 to 1440 px. The current sample categories fit on one page each, so pagination verification covered correcting out-of-range URLs.

## Workshops

- Added the localized `/workshops` and `/en/workshops` event program, with a featured workshop, date-led calendar groupings, and a separate past-events view.
- Search, quick dates, category and subcategory, location, custom dates, delivery format, skill level, payment, price range, availability, sorting and pagination use shareable URLs.
- The workshop reader extends the existing two workshop records and uses explicitly labeled additional sample events and applications. Places are derived from capacity and accepted applications only. Schedule calculations use Asia/Baku, and upcoming results exclude events that have already started.
- Workshop cards link to planned detail URLs. The organizer CTA uses the existing instructor entry route (`/sign-in`). Both destinations remain on the localized fallback in this phase.

Chrome verified search, combined filters, all four quick-date filters, sorting, page 2, the completed archive, legacy homepage workshop links, favorites, locale retention, keyboard focus in the mobile drawer, and the existing CTA hover. Checked layouts from 360 to 1440 px in both languages and themes. Deterministic checks covered Baku midnight, week and weekend boundaries, leap-month dates, accepted application counts, in-progress and completed events, and an empty upcoming program. TypeScript, ESLint, and the production build passed.
