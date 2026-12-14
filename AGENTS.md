# LearnCraft project instructions

- Use the shared `BrandLogo` and the interconnected LC lettermark in `public/monogram.svg` across public pages and the favicon. Keep Learn in the theme-aware primary color and Craft in terracotta italic serif. Preserve the five primary header links and the distinct header and footer structures.
- Keep the public header fixed at the top. Use the shared responsive header height for page spacing and anchor offsets, and keep the mobile drawer above the header.
- Keep `BackToTop` in the public layout. Preserve the `#navbar` anchor and explicit scroll to document position zero, keep the control below navigation overlays, and honor Reduced Motion.
- Keep the artisan beaver decorative and reuse its shared SVG for the header peek and confirmed action success. Use one brief peek with head and paintbrush motion on fine-pointer hover or keyboard focus. Keep the navbar, logo hit area, and wordmark placement stable, and respect Reduced Motion.
- Localize interface content in both `messages/az.json` and `messages/en.json`. Verify longer Azerbaijani strings, the AZ/EN labels, and light and dark themes.
- Keep semantic colors and motion tokens in `src/app/globals.css`. Use Playfair Display for editorial headings and Inter for interface text.
- Follow [the design system](docs/design-system.md) for motion presets, timings, keyboard and touch feedback, reduced motion, and viewport reveals.
- Use the shared variants in `src/components/ui/button-motion.css`. Use the teaching CTA color pair as the shared resting and hover colors for every `.button` on native buttons and links. Keep each variant border fixed. Move only the button and section-link arrows 5 px on fine-pointer hover. Use 300 ms ease-in-out, reserve space inside section links, keep their colors and borders fixed, and leave category arrows centered. Preserve visible keyboard focus and skip movement with Reduced Motion. Play the 2350 ms `MascotSuccess` gesture only after confirmed success. Skip it for failures, navigation, and Reduced Motion.
- Keep homepage content server-rendered by default. Reuse CSS for motion and use the shared observer for one-time section reveals. Keep content visible before hydration and immediately available with reduced motion.
- Treat homepage fixtures as samples. Use the existing route map and keep unfinished destinations on the localized fallback until their implementation is in scope.
- Keep fictional statistics in the typed demo fixtures and visibly label them. Import and render the statistics bar from the development branch only until verified data is available.
- Verify type checking, lint, production build, both languages, both color modes, and reduced motion. For homepage layout changes, check widths of 360, 390, 768, 1024, and 1440 px.
