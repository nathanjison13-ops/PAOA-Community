# PAOA Community — Frontier design direction

## Design goal

Present PAOA as a precise, trustworthy Acode plugin for developers who work on mobile. The site should explain the product quickly, demonstrate real capabilities, make the next step obvious, and be honest about what the plugin does not provide.

## Positioning

**A sharper workflow. Inside Acode.**

PAOA is an Acode plugin. It is not a standalone IDE, compiler, runtime, build system or debugger. The page demonstrates editor assistance and makes language-tool dependencies explicit.

## Color system

Two primary colors and five supporting colors:

| Role | Name | Hex |
|---|---|---|
| Primary 1 | Obsidian | `#0A0B09` |
| Primary 2 | Signal Amber | `#E5A85D` |
| Secondary 1 | Warm Paper | `#F1E8D8` |
| Secondary 2 | Weathered Stone | `#A99C87` |
| Secondary 3 | Graphite Surface | `#1A1D18` |
| Secondary 4 | Pixel Moss | `#AFC17B` |
| Secondary 5 | Oxide | `#B96D52` |

Use Obsidian as the dominant background and Signal Amber for primary actions, focus, and important state. Warm Paper is the main text color. Stone handles secondary copy. Graphite creates surface separation. Moss and Oxide are reserved for success and error states. Avoid spreading every accent equally across the page.

## Visual language

- ASCII and terminal references are used as a recognizable product motif, not as a wall of decoration.
- Pixel geometry appears in small details, status marks and the community illustration.
- The main product visual is a readable editor preview, supported by a live HTML/CSS exploded view of six real plugin layers. The exploded diagram uses selectable controls and live text instead of a flattened poster.
- The exploded-section background uses layered radial lighting, a restrained amber grid and a subtle pixel texture. Keep feature labels as HTML for readability, responsive layout and accessibility.
- Use disciplined grids, thin dividers, large editorial headlines and compact monospace labels.
- The design remains dark, warm and restrained. No purple gradients, generic neon haze, or fabricated customer logos and metrics.

## Conversion structure

1. Hero: identify the product as an Acode plugin, state the practical value, show the editor preview, and offer feature exploration plus Discord.
2. Product facts: Acode-native, multi-language editor assistance, local dictionary and MIT license.
3. Exploded product view: six selectable layers for the Acode editor surface, spelling, local diagnostics, native settings, appearance and GIF themes, and portable workflow commands.
4. Capability grid: spelling, local diagnostics, editor settings, themes, portable preferences and command-palette actions.
5. Interactive preview: let visitors inspect diagnostics, spelling and theme examples without pretending a compiler is running.
6. Workflow: explain setup and the role of Acode integrations.
7. Product boundaries: explain the difference between PAOA's local checks and full language tooling.
8. Community and FAQ: provide a Discord route and GitHub issue route; answer important objections.

Never fabricate adoption statistics, customer logos, testimonials, performance claims, or live compiler output. Do not promise a download until an official plugin package/release is actually hosted.

## Motion system

- Hero text enters once with a short opacity/translate transition.
- Sections reveal once on intersection; the observer unobserves each revealed element.
- Buttons and cards use small hover/focus translation and color transitions.
- Feature tabs change instantly with clear active state and keyboard support.
- Exploded-view controls highlight the selected layer with a short border, elevation and surface transition.
- Avoid infinite marquees, constant parallax, cursor trails, flashing, or auto-playing carousels.
- Animate only `opacity` and `transform` for entrance/hover movement.
- Respect `prefers-reduced-motion`; reveal content immediately and disable smooth scrolling when reduced motion is requested.
- Keep interactions optional, short and useful.

## Research references

- Evil Martians, “We studied 100 dev tool landing pages—here’s what really works in 2025” (July 8, 2025): https://evilmartians.com/chronicles/we-studied-100-devtool-landing-pages-here-is-what-actually-works-in-2025
- daily.dev Ads, “How to Create Developer-First Landing Pages That Convert” (May 9, 2026): https://business.daily.dev/resources/create-developer-first-landing-pages-convert/
- Chrome for Developers, “Motion”: https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion
- Figma, “100 of the best color combinations”: https://www.figma.com/resource-library/color-combinations/

## Operational note

The Discord button is rendered as unavailable until a valid HTTPS invite is configured in `config.js`. This prevents dead links or guessed invite URLs. The page contains no Buy Me a Coffee link, configuration or integration.