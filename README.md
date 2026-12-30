# PAOA Community website

A responsive, animated community homepage for Program All in One Advanced (PAOA), an Acode plugin. The site uses static HTML, CSS, and vanilla JavaScript and deploys through GitHub Pages.

## Homepage structure

1. **Hero** — explains that PAOA is an Acode plugin and directs visitors to the feature overview.
2. **Features** — introduces Acode-first integration, multi-language editor enhancements, and mobile-focused workflow goals without presenting PAOA as a standalone app.
3. **Why PAOA** — explains the purpose of the project and its community.
4. **Contribute** — invites visitors to ask questions, share discoveries, and make useful contributions.
5. **Values** — describes the project's principles.
6. **Feedback** — links directly to GitHub Issues for bug reports and ideas.
7. **FAQ** — answers the most important first-visit questions.
8. **About Us** — the final section at the bottom of the page.

The Discord action stays in the top navigation. It remains visibly disabled with an explanatory message until a real invite is configured; there is no separate Discord landing section.

## Design system

The visual identity uses exactly three brand colors:

- Support A: Soft Peach `#FFF0E6`
- Support B: Ultramarine `#1826A8`
- Accent: Electric Lime `#D8FF3E`

Typography uses DM Sans for body/UI text, Outfit for display headings, and DM Mono for technical labels. The site uses a shared 24 px outline SVG icon system, alternating peach and ultramarine sections, and rounded editorial buttons.

## Motion and accessibility

- Hero entrance, organic floating artwork, scroll reveals, hover feedback, ticker, and scroll-linked palette changes.
- Motion respects `prefers-reduced-motion`.
- Keyboard focus states and a skip-to-content link are included.
- Discord remains understandable when its invite URL has not been configured.
- Feedback opens the repository's GitHub Issues page in a new tab.

## Configure the Discord invite

Edit `config.js` and set `discordInvite` to a real HTTPS invite URL:

```js
window.PAOA_CONFIG = {
  discordInvite: "https://discord.gg/your-real-invite",
  buyMeACoffee: ""
};
```

Do not put a placeholder invite into production. The invite control will stay disabled until the URL passes validation.

## Deployment and checks

GitHub Actions validates the site with `node --check script.js` and `node --test tests/*.test.cjs`, then publishes the repository root to GitHub Pages.
