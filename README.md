# PAOA Community website

A responsive, animated community landing page built with static HTML, CSS, and vanilla JavaScript and deployed through GitHub Pages.

## Design system

The visual identity uses exactly three brand colors:

- Support A: Sage Mist \`#F0F4F1\`
- Support B: Deep Pine \`#1A382B\`
- Accent: Coral \`#FF7A59\`

A consistent inline SVG icon set uses a shared 24 px outline grid, rounded strokes, and accessible decorative-icon handling.\n\nThe page background and foreground transition between Soft Peach and Ultramarine as themed sections pass through the center of the viewport. Electric Lime is reserved for high-attention moments and primary actions.

## Motion and loading

- Hero entrance, organic floating artwork, scroll reveals, hover feedback, ticker, and scroll-linked palette changes.
- Motion respects \`prefers-reduced-motion\`.
- The skeleton screen mirrors the page layout and appears only when the initial load takes longer than 280 ms, avoiding a flash on fast loads.
- Scroll and pointer work is kept lightweight and off-screen animations are paused when the document is hidden.

## Configure links

Edit \`config.js\`:

- \`discordInvite\`: add a permanent HTTPS Discord invite URL when ready.
- \`buyMeACoffee\`: add the project's HTTPS support page URL if one is created.

The invite controls remain disabled until a valid Discord invite is configured. The optional support link stays hidden until a valid destination is provided. No placeholder invite or payment URL is embedded.

## Deployment and checks

GitHub Actions validates the site and runs the smoke tests before publishing the root directory to GitHub Pages.
