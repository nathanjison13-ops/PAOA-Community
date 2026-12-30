# PAOA Community website

A responsive, terminal-inspired community website for Program All in One Advanced (PAOA), a free, MIT-licensed Acode plugin.

## Local development

The site uses static HTML, CSS and vanilla JavaScript. No build step or package installation is required.

```sh
python -m http.server 8000
```

Open `http://localhost:8000` in a browser.

## Configure Discord

Edit `config.js` and set the official invite URL:

```js
window.PAOA_CONFIG = {
  discordInvite: "https://discord.gg/your-real-invite"
};
```

Use a real HTTPS invite from the PAOA Discord server. Until a valid invite is configured, Discord actions remain visibly unavailable rather than linking to a placeholder.


## Validation

```sh
node --check script.js
node --test tests/*.test.cjs
```

GitHub Actions runs these checks before publishing the repository root to GitHub Pages.

## Product showcase

The homepage includes an interactive exploded view of six real PAOA layers. Select a layer to highlight it in the product diagram. The section background is built in CSS, keeping the illustration responsive, lightweight and readable rather than embedding marketing claims into a flattened image.

## Design direction

See [`DESIGN.md`](DESIGN.md) for the positioning, two-primary/five-secondary color system, layout strategy, conversion flow, accessibility requirements and motion principles.

## Project links

- Website source: https://github.com/nathanjison13-ops/PAOA-Community
- Issues and feedback: https://github.com/nathanjison13-ops/PAOA-Community/issues

The product preview on the homepage is explicitly illustrative. PAOA's local structural checks are not a full compiler, and deeper language tooling depends on compatible integrations installed in Acode.