# Ethan Diederich â€” portfolio

Static Astro + TypeScript site with plain CSS. Website and case studies only;
the Automotive Quality Intelligence pipeline and app will have a separate repo.

## Local development

Use Node.js 24 LTS and npm (Node 22.23.4+ is supported by the installed Astro version).

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

Development: `http://localhost:4321`. Preview serves the production `dist/` output
at the same address; stop the dev server first. Dependencies are pinned by
`package-lock.json`. The public portfolio builds without external services.
For the private planner at **/pilot-planner/**, follow the
[Supabase and GitHub Pages setup guide](docs/pilot-planner.md).

## Deployment settings

- Remote: `https://github.com/Diederichet/Diederichet.github.io.git`.
- Confirmed default branch: `main`.
- [Pages workflow](.github/workflows/deploy.yml) follows the
  [official Astro guide](https://docs.astro.build/en/guides/deploy/github/),
  checks and builds with Node 24, and deploys on pushes to `main` or manual runs.
- When ready to publish, set GitHub **Settings â†’ Pages â†’ Source** to **GitHub Actions**.
- Preserve the custom domain `ethandiederich.dev` in Pages settings and verify
  its Porkbun DNS points to GitHub Pages; enable HTTPS when available.
  This implementation does not change GitHub or DNS settings.
- [Astro configuration](astro.config.mjs) uses `https://ethandiederich.dev` and
  domain-root base `/`, not a repository-name prefix.
- The original root [CNAME](CNAME) is retained. [public/CNAME](public/CNAME)
  carries the same domain into `dist/CNAME`. Keep both and the Astro site URL
  synchronized if the domain changes.

The supplied domain placeholder was not used because the repo already had a real
domain. Review locally before committing or pushing: a push to `main` will trigger
the deployment workflow once Actions/Pages is enabled.

## Add a case study

1. Add `src/pages/projects/<slug>.astro`, using the existing
   [case study](src/pages/projects/automotive-quality-intelligence.astro) as a guide.
2. Use [Layout](src/layouts/Layout.astro) with a unique title and description.
3. Describe the question, status, public sources, methods, limitations, and only
   verified findings. Clearly distinguish planned work from completed work.
4. Add a card or update a future-direction entry on [the homepage](src/pages/index.astro).
   Use root-relative links such as `/projects/<slug>/`.
5. Put static assets in `public/` and reference them from `/`. Only add demo,
   source, rÃ©sumÃ©, or contact links when real URLs/files are available.
6. Run checks and the production build, then preview both pages at desktop and
   narrow widths. Verify links, asset paths, and page titles.

Do not add proprietary employer material, raw analytics downloads, or pipeline code.
