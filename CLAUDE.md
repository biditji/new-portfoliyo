# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Next.js dev server (http://localhost:3000)
- `npm run build` / `npm start` — production build / serve
- `npm run lint` — ESLint (flat config, `eslint.config.mjs`)

There is no test suite. Path alias: `@/*` → `src/*`.

## Stack

Single-page portfolio: Next.js 16 (App Router), React 19, Tailwind CSS v4 (tokens in `src/app/globals.css` via `@theme inline` and CSS variables), GSAP (ScrollTrigger + SplitText) and Lenis smooth scroll.

## Architecture

- `src/app/page.tsx` composes the page from section components in `src/components/sections/` (Hero → Intro → Work → About → Experience → Skills → Contact, then Footer). Content lives in `src/data/*` (`site.ts`, `projects.ts`, `experience.ts`, `skills.ts`); edit data there rather than in components. Project media is in `public/work/`.
- **Animation is split from markup.** Components in `src/components/` render DOM with `data-*` hooks (e.g. `data-rise`, `data-mask`, `data-reel`, `data-push-stage`); matching modules in `src/animations/` select those attributes and build GSAP timelines. When changing a section's motion, change both the `data-*` attributes and the animation module.
- **GSAP registration** happens only in `src/lib/gsap.ts` — always import `gsap`, `ScrollTrigger`, `SplitText` from `@/lib/gsap`, never from `gsap` directly.
- **`useMotion(ref, setup)`** (`src/hooks/useMotion.ts`) is the standard way for a section to run animations: it wraps `gsap.matchMedia()` scoped to the section, passes conditions (`motion`, `reduced`, `desktop`, `tablet`, `mobile`, `fine`; queries defined in `src/lib/media.ts`), and auto-reverts everything on change/unmount. `setup` must be a module-level function (stable identity). Honour `c.motion` by falling back to simple fades for reduced motion.
- **Lenis** is created in `SmoothScroll.tsx`; other code reaches it through the module-level getter in `src/lib/lenis.ts` (used in event handlers like scrollTo/stop/start) rather than React state/context.
- Scroll-scrubbed timelines use `fromTo` rather than `from` (from-values get mis-recorded on ScrollTrigger refresh) and `invalidateOnRefresh` where values depend on layout — keep that convention.
- Global chrome (Preloader, CustomCursor, Navigation, GridOverlay, page transitions) lives in `src/components/` and `src/animations/{cursor,menu,transitions}.ts`, mounted from `src/app/layout.tsx`.
