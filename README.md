# AURÉA — Atlas of Coffee & Beans

A multi-page coffee encyclopedia and interactive pairing guide designed in **Alabaster & Brushed Gold** with an alternate **Midnight Obsidian & Champagne Gold** dark theme.

![AURÉA Brand Logo](public/assets/aurea-brand-sheet.jpg)

## Features
- **Live Hero Brewing Animation:** Looping GSAP brushed-brass pour-over ritual with a `Brew / Photo` toggle, stage progress card, and scroll-clean GPU animations.
- **Four Bean Species & World Map (`/beans`):** Arabica, Robusta, Liberica, and Excelsa comparison cards, 8 single-origin regions, an interactive Coffee Belt SVG world map, and a side-by-side Flavor Radar comparator.
- **Atlas of 21 Coffee Types (`/atlas` & `/atlas/:id`):** Searchable, URL-synced encyclopedia with layered cup SVGs, dedicated recipe pages, drink-vs-drink radar comparisons, downloadable **PNG letterpress recipe cards**, and a watch-bezel **Brew Timer** with cup scaling and audio chimes.
- **Pairing Lab & 18 Espresso Tonic Recipes (`/pairings`):** Interactive `3,840`-combination drink builder with harmony scoring, 8 global signature presets, a 4-tab food/spice pairing matrix, and a clickable **18-recipe Espresso Tonic** collection with full modal details.
- **Brew Guide (`/guide`):** Watch-bezel timer, interactive 4-level Roast Wheel, and 6-tier Grind Size chart.
- **Coffee Concierge Quiz (`/discover`):** 3-question personalized coffee matcher.
- **Extras:** Saved Tasting List drawer (`localStorage`), `Ctrl / ⌘ + K` quick-jump command palette, sliding `layoutId` tab transitions, Porcelain ↔ Obsidian theme toggle, and `public/_redirects` for static SPA hosting.

## Tech Stack
- React `19.3.1` · TypeScript `7.1.2` · React Router `7.18.8`
- Vite `8.4.4` (Rolldown vendor code-splitting) · Tailwind CSS `4.3.5`
- GSAP `3.15.1` · Motion `15.0.3` · Lucide React `1.94.0`

## Local Development
```bash
npm install
npm run dev      # http://localhost:3000/
npm run build    # TypeScript check + production build in dist/
npm run preview  # http://localhost:4000/
```
