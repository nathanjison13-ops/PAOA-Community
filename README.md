# PAOA Community website

The public-facing website for PAOA, a free, MIT-licensed Acode plugin. The site uses plain HTML, CSS and JavaScript so it remains lightweight and easy to maintain.

## Local development

No build step or package installation is required.

```sh
python -m http.server 8000
```

Open `http://localhost:8000`.

## Validation

```sh
node --check script.js
node --test tests/*.test.cjs
```

GitHub Actions runs these checks before publishing the site to GitHub Pages.

## Product accuracy

The site describes PAOA's current scope: spelling assistance, selected local file checks, supported Acode preferences, themes and GIF backgrounds, settings backup, and command-palette actions. PAOA is not a compiler, debugger, build system or full language analyzer.

The hero is a capability map, not a screenshot or simulated running editor. The feature preview panels are illustrative.

The website does not currently host a public plugin ZIP or verified Acode Store listing. Do not add a download CTA until an official release artifact is published and tested.

## Project links

- Website: https://nathanjison13-ops.github.io/PAOA-Community/
- Website source: https://github.com/nathanjison13-ops/PAOA-Community
- Website feedback: https://github.com/nathanjison13-ops/PAOA-Community/issues
- Acode plugin documentation: https://docs.acode.app/docs/getting-started/intro
