# PAOA Community website

A static, responsive landing page for the PAOA developer community. The site is built with HTML, CSS, and vanilla JavaScript and is deployed through GitHub Pages.

## Configure community and support links

Edit \`config.js\`:

- \`discordInvite\`: add a permanent Discord invite URL when the community invite is ready.
- \`buyMeACoffee\`: add the project's support page URL if one is created.

The invite controls remain disabled until a valid HTTPS Discord invite is configured. The optional support link stays hidden until a valid HTTPS Buy Me a Coffee URL is provided. No placeholder destination is embedded.

## Design and behavior

- Desktop and mobile layouts use the same content hierarchy.
- The hero geometry is original inline SVG, with a small pointer-parallax effect on fine-pointer desktop devices.
- Motion is progressively enhanced and disabled for reduced-motion preferences.
- Navigation is keyboard-operable and collapses into a mobile menu.
- External destinations are host-validated and opened with \`noopener noreferrer\`.

## Deployment

GitHub Actions validates the site and deploys the root directory to GitHub Pages on each push to \`main\`.

## Automated checks

The smoke tests cover page structure, unique IDs, asset references, removed legacy comparison UI, motion behavior, keyboard-accessible invite handling, secure external destinations, and mobile menu state.
