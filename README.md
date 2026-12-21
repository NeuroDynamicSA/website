# NeuroDynamic Website
[![Netlify Status](https://api.netlify.com/api/v1/badges/f7c903b5-dabd-460d-b7c6-97e6f68519f7/deploy-status)](https://app.netlify.com/projects/frolicking-bubblegum-5a09f9/deploys)

Welcome to the [NeuroDynamic](https://neurodynamic.sa) website. This website uses the [Hugo](https://gohugo.io/) web framework and is deployed using [Netlify](https://netlify.com/).

## How to Develop
### Required Software
To be able to develop the website, you need both [Node](https://nodejs.org/) (with [npm](https://www.npmjs.com/), and [Hugo](https://gohugo.io/) installed on your workstation.

### Starting and Working with Hugo
```sh
npm install
npm run dev
```

The website will be on http://localhost:1313

## How the redesigned pages are built (December 2026)

The pages no longer use the Bigspring theme's templates. Each page is a standalone layout in `layouts/` (`layouts/index.html`, `layouts/_default/nd-*.html`, `layouts/404.html`), picked by the `layout` field in its file under `content/english/`. Styles, scripts, fonts and images are plain files in `static/`.

The layouts are generated from `design-source/`:

- `build.py` writes every page (copy, sections, services, FAQ). `v2.py` and `v3.py` hold shared parts (team, footer, service pages), `articles.py` the Insights guides, `logos.py` the logo strip.
- `port_hugo.py` turns those pages into the Hugo layouts and content files, keeps the addresses (`/services/`, `/about/`, `/contact/` ...) and adds canonical and social tags.

To change copy: edit `design-source/`, run `sh design-source/rebuild.sh` from the repository root, check with `hugo server`, then commit. Privacy Policy and Terms stay in Markdown (`content/english/privacy-policy.md`, `terms-conditions.md`) and can be edited directly.

The contact form uses Netlify Forms (`data-netlify="true"`). Form detection must be turned on in Netlify (Forms, then Enable form detection), with an email notification to info@neurodynamic.sa.
