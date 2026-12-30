# Ohnorr Portfolio — Design Engineering Rules

1. **Stack**: Astro 5, TypeScript, Tailwind CSS, Astro Content Collections (MDX), and Astro View Transitions. Zero heavy React/Framer/GSAP bundles. Use lightweight vanilla JS only for tab switching, mobile menu, lightbox, and live Lagos clock.
2. **Speed & Image Pipeline**:
   - Store all site images in `src/assets/` and render via Astro's `<Picture />` or `<Image />` component (`formats={['avif', 'webp']}`, `widths={[640, 1200, 1920]}`).
   - Always output explicit `width`/`height` or aspect ratios (CLS = 0). Use `loading="lazy"` everywhere below the fold and `fetchpriority="high"` on above-the-fold hero media only.
   - Keep the homepage featherlight: only show cover thumbnails on `/`; load full case study slides and multi-image spreads on `/work/[slug]`, `/visuals/[slug]`, and `/archive`.
3. **File & Folder Naming**:
   - Use lowercase letters and underscores (`_`) for all created filenames and folders (avoid hyphens and special characters).
4. **Strict Brand Palette**:
   - Paper canvas: `#F5F0E6`
   - Warm sand surface/accent: `#D8CBB1`
   - Deep oxblood signature: `#530F06`
   - Obsidian ink: `#120D0C`
   - Muted ink: `#5C534C`
   - Pure light ink/logo: `#FEFEFE`
   - Hairline border: `rgba(18, 13, 12, 0.12)`
   - **Contrast rule**: Never place `#D8CBB1` body text on `#F5F0E6`. Use `#120D0C`, `#530F06`, or `#5C534C` for readable text on light backgrounds, and `#FEFEFE` / `#D8CBB1` on `#530F06` or `#120D0C`.
5. **Typography & Grid**:
   - Self-host `@fontsource/cormorant-garamond` (editorial display), `@fontsource/geist-sans` (UI/body), and `@fontsource/geist-mono` (coordinates, labels, timestamps).
   - Strict 8px spatial scale with generous editorial whitespace and soft tactile card shadows.
6. **Motion**:
   - Fast, crisp, tactile: `220ms–260ms cubic-bezier(0.22, 1, 0.36, 1)`. Zero slow scroll-jacking.
7. **Logo & Subtle Interstellar Details**:
   - Render `raw_content/brand/ohnorr_symbol.svg` as an inline Astro component (`fill="currentColor"`, `viewBox="0 0 733 398"`).
   - Keep Interstellar nods subtle and editorial: gravitational hover micro-interaction on the `Ø` mark, Lagos coordinates (`6.5244° N, 3.3792° E`), `"It's not possible. No, it's necessary."`, and a live `LAGOS HH:MM WAT` clock next to a quiet `T+00:00` session timer in the footer.
   - Keep the site strictly focused on design, with only one tiny muted mono link in the bottom-right footer corner: `Audio / Ø ↗`.