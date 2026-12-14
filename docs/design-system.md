# LearnCraft design system

## Visual foundation

Use the semantic colors in `src/app/globals.css`. Green carries the primary actions, warm paper tones establish surfaces, and terracotta is reserved for small accents. Dark mode uses its own warm green and neutral tokens. Keep text and icons legible on their assigned surfaces and use the focus token for a visible keyboard outline.

Use Playfair Display for headlines and selected section titles. Use Inter for navigation, metadata, prices, and controls. Let existing artistic photography and editorial composition lead. Limit paper texture to small decorative areas and reserve photo overlap for secondary imagery. Keep the shared brand identity and primary navigation structure consistent across public pages.

## Motion presets

CSS in `src/components/home/home-editorial.css` supplies the hero entrances and interaction presets. Use `motion-fade-in` for quiet opacity changes, `motion-fade-up` for the hero heading, `motion-stagger` with `motion-stagger-item` for the hero sequence, and `motion-image-reveal` for the full photo composition. Pair color-only hover feedback with a visible keyboard focus state.

| Use | Token | Value |
| --- | --- | --- |
| Microinteraction | `--motion-micro` | 190 ms |
| Back to Top visibility | `--motion-button` | 300 ms |
| Button background, foreground, and arrow hover | `--motion-button-hover` | 300 ms, ease-in-out |
| Card border color | `--motion-card` | 240 ms |
| Hero text fade | `--motion-section` | 520 ms |
| Hero image reveal | `--motion-hero` | 720 ms |
| Hero stagger interval | `--motion-stagger` | 90 ms |
| Scroll reveal | `--motion-scroll-duration` | 650 ms |
| Mobile scroll reveal | `--motion-scroll-mobile-duration` | 480 ms |
| Scroll stagger interval | `--motion-scroll-stagger` | 100 ms |
| Mobile navigation | `--motion-drawer` | 280 ms |
| Color mode transition | `--motion-theme` | 240 ms |
| Header scroll state | `--motion-header` | 200 ms |
| Confirmed action success | `--motion-mascot-success` | 2350 ms |
| Brand reveal / retreat | `--motion-mascot-in` / `--motion-mascot-out` | 460 ms / 420 ms |

Use the shared `--motion-ease` curve for hero and interaction motion. Keep hero heading travel to 8 px and keep interactive cards stationary. Animate transforms and opacity, reserve image space before download, and keep interactive controls operable during motion.

## Scroll reveals

Use `ScrollReveal` for a heading block, CTA, or footer content. For lists, use `StaggerContainer` with `StaggerItem` so siblings entering together are spaced by the configured interval. Keep the list wrapper and section backgrounds stable. Choose a single reveal target for each piece of content to avoid stacking movement.

Import `src/components/ui/scroll-reveal.css` on the page and mount one `ScrollRevealObserver` with a selector for that page's reveal targets. The defaults fade from zero opacity and travel up 40 px, or 24 px on mobile, on the `--motion-scroll-ease` curve. Targets reveal once when about 15% visible. The components accept direction, duration, delay, distance, threshold, and mobile duration and distance overrides. Stagger intervals can be set on each container. Durations and delays use milliseconds, distances use pixels, and thresholds use fractions from zero to one.

Only targets below the initial viewport are observed. Content starts visible in server HTML and stays visible if observation is unavailable. Stop waiting for an animation as soon as a target takes keyboard focus. Once a target has entered, scrolling back does not restart it.

Use `prefers-reduced-motion` to skip nonessential motion and keep content immediately visible. Preserve keyboard focus, menu dismissal and return focus, and visible touch feedback. Keep carousels, cursor tracking, continuous movement, and scroll-based page control out of the homepage.

## Fixed header and mascot

The public layout renders a fixed, full-width header on the background token. `--site-header-row-height` defines the row height at each breakpoint. `--site-header-height` includes the bottom border and supplies both the main content offset and anchor scroll padding. Apply the offset to the main region so the drawer's body scroll lock preserves it. Keep the row height and navigation alignment stable while scrolling. The top-of-page sentinel controls the shadow without a continuous scroll listener in browsers with IntersectionObserver.

Use the shared layer order for public navigation. The fixed header sits below the modal scrim and drawer. The focused skip link sits above the header so it stays usable. Keep the drawer in its existing portal.

Use `BrandLogo` in the header, drawer, and footer. The interconnected LC with its sparkle comes from the `lc-lettermark` group in `public/monogram.svg`, which also supplies the favicon. Keep Learn in primary-colored Inter and Craft in terracotta Playfair Display italic. Use the active theme for the wordmark and mark in the interface. Keep the existing logo dimensions and navbar spacing.

The header opts into the standard `BrandMascot` pose through `BrandLogo`. The success interaction uses the same SVG in its articulated pose. The artisan beaver is an inline decorative SVG with no pointer or accessibility events. Fine-pointer hover and keyboard focus reveal it behind the LC, tilt its head and paintbrush, lift the mark slightly, and draw a short brushstroke under Craft. Touch navigation remains a single tap, and Reduced Motion shows the matching state immediately.

## Back to top

Render one `BackToTop` in the public layout. Use the 48 px forest-green icon control with a 24 px inset plus the viewport safe area. Its layer sits below the fixed navbar and mobile drawer. Reveal it after about 400 px of scrolling and remove it from keyboard and assistive technology navigation while hidden.

Keep `href="#navbar"` and explicitly scroll to document position zero on activation. This keeps the locale, route, and URL state intact. Return focus to the navbar without moving the page before scrolling. Use the shared button color feedback and motion tokens. Reduced Motion makes both scrolling and visibility changes immediate.

## Button variants and success feedback

All elements with the `.button` class use the teaching CTA color pair. The dark resting surface and light foreground reverse on hover in each theme. Each variant uses the same border color at rest and on hover. Keep border, padding, and dimensions fixed.

On fine-pointer hover, `.button`, `.section-link`, and `.button-text` move only their trailing arrow 5 px right. Use 300 ms ease-in-out in both directions with zero delay. Reserve 8 px at the inline end of text controls so the arrow stays inside the link. Text links retain their original colors, and category arrows stay centered with their original hover appearance.

Preserve visible keyboard focus, native disabled behavior, and aria-busy while waiting for a result. Keep the favorite heart fill feedback at 190 ms. Reduced Motion keeps arrows stationary and applies button color changes immediately.

Render `MascotSuccess` with the button ref only after the operation succeeds. For a local favorite, mount it when the saved state is committed. For asynchronous actions, wait for a confirmed success response before mounting it. Use a fresh mount for each confirmed success. Keep the actual result available through the button state or the surrounding interface.

The shared artisan beaver emerges from the button edge, smiles, raises its own paw for a thumbs-up, nods, and retreats in one 2350 ms sequence. The pass-through portal keeps the button and container stationary and places the character outside clipped cards. Decorative SVG parts stay out of the accessibility tree and Reduced Motion skips the gesture. Navigation, cancellations, and failed requests never start the sequence.

## Statistics

Use a compact forest-green panel with terracotta icons and editorial numerals. Keep four columns on larger screens and a compact two-by-two grid on phones. Keep the localized demo label visible whenever using the development fixture. Import and render the demo bar only in development. Production can show statistics once verified values are available.

Wrap the panel in `ScrollReveal` and keep the counters inside one `AnimatedCounterGroup`. The group starts once on viewport entry and counts for 1400 ms per item, with a 100 ms stagger. Reserve the width of the final value and use tabular numerals. Expose the final value to screen readers and keep the moving digits decorative. Reduced Motion and browsers without observation show the final values immediately.

## Explore catalog

The localized Explore route uses the shared page shell, course cards and sheet dialog. Use a filter sidebar and a three-column grid at 1100 px and above. The drawer replaces the sidebar on narrower screens. Switch from a single column to two at 680 px. Keep the search and sort native and retain the shared button styles.

The catalog reads `q`, `category`, `subcategory`, `city`, `format`, `level`, `payment`, `language`, `instructorType`, `minPrice`, `maxPrice`, `sort`, and `page` from the URL. Category values use the existing slugs. Search, sort and filter changes reset pagination. Clear all filters keeps the search and sort. Sample dates and filter metadata live in `src/data/explore.ts`, and the existing card title opens its planned detail URL.
