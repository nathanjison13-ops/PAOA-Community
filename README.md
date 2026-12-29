# PAOA Community website

Static responsive landing page deployed using GitHub Pages.

## Configure links

Edit `config.js`:

- `discordInvite`: paste the permanent Discord invite URL.
- `buyMeACoffee`: paste the Buy Me a Coffee page URL.

The buttons show a setup notice until valid links are added. No fake invite or payment destination is embedded.

## Deployment

GitHub Actions deploys the root directory to GitHub Pages on every push to `main`.


## Automated checks

Every deployment runs Node's built-in syntax and smoke tests before publishing. The checks cover required assets and IDs, the comparison slider's accessible state, and safe behavior for unconfigured or invalid external links.
