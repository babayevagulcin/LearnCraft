# LearnCraft

LearnCraft helps people discover creative courses and hands-on workshops in Azerbaijan. The current frontend includes the homepage and localized Explore catalog, alongside shared navigation and theme controls.

## Run locally

Use Node.js 22.13 or later.
The development and production scripts use Next.js’s webpack compiler for compatibility with the CSS toolchain.

```sh
npm ci
npm run dev
```

The Azerbaijani homepage opens at `http://localhost:3000/`. English opens at `http://localhost:3000/en`. The language control saves the selected locale. The theme follows the system preference until a visitor selects a theme.

```sh
npm run lint
npm run typecheck
npm run build
```

## Project structure

- `src/app/[locale]` contains the homepage, Explore catalog, global layout, and localized fallback.
- `src/components/site` contains shared navigation, theme controls, and branding. `src/components/home` contains the homepage sections and cards.
- `src/data/home.ts` holds shared homepage fixtures, extended for discovery by the sample catalog in `src/data/explore.ts`. `messages/az.json` and `messages/en.json` hold localized copy.
- `src/app/globals.css` defines the semantic color and typography tokens. Inter and Playfair Display are self-hosted with their extended Latin subsets.
- `public/monogram.svg` supplies the same LC geometry to the brand component and favicon. `public/images` contains the optimized homepage photography.
- [Design system](docs/design-system.md) documents the visual foundation, motion presets, and accessibility rules.

The homepage search sends a GET request to the localized Explore route with the `q` parameter. Category cards pass a `category` parameter. The catalog is available at `/explore` and `/en/explore`. Shareable query parameters are documented in [the design system](docs/design-system.md#explore-catalog). Course detail and other unfinished routes use the localized fallback. Favorites toggle in temporary component state.

## Photography

The built-in image generation tool created the source photography. Contact sheets were split into individual WebP assets in `public/images`.

- **Studio hero** — Photorealistic landscape editorial photograph of an Azerbaijani potter in a linen shirt and dark apron shaping a low terracotta bowl. Frame the clay-streaked hands and wheel with warm side light and shelves of handmade ceramics. Use natural textures and warm taupe shadows. Omit text, logos, and borders.
- **Categories** — Three-column by two-row editorial photography contact sheet. Show linen and dressmaking tools, handmade clay bowls, a botanical watercolor, a jeweler’s brass earrings and pliers, knitting with oat and olive yarn, and dried flower paper crafts. Use tactile textures, natural daylight, earthy color, and no gutters or type.
- **Course covers** — Two-by-two editorial photography contact sheet. Show hands guiding cotton through a sewing machine, wedging orange clay, painting a blue-green botanical watercolor, and threading stone beads. Use muted warm earth tones, directional natural light, and no gutters or typography.
- **Workshops and instructor portraits** — Two-by-two editorial contact sheet used for `workshop-ceramic.webp`, `workshop-printmaking.webp`, `instructor-pottery.webp`, and `instructor-watercolor.webp`. Show hands painting cobalt marks on ceramics, botanical block printing on linen, an environmental portrait of a ceramics maker, and an environmental portrait of a watercolor instructor. Use warm, directional daylight and working studio settings. Omit typography, borders, and watermarks. Instructor identities and workshop listings are development fixtures.
- **Instructor invitation** — Candid landscape image of hands demonstrating botanical embroidery on linen at a wooden studio table, with soft light and terracotta and olive threads. Saved as `teaching-studio.webp`.
