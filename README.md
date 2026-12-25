# Ethan Diederich — professional portfolio

Static Astro + TypeScript, plain CSS, and no client-side JavaScript on professional profile pages. Use Node 24 LTS and npm. Run `npm ci`, then `npm run dev` for a local preview. Run `npm run check`, `npm run build`, and `npm run preview` to check the production output.

## Professional content

[Profile data](./src/data/profile.ts) supplies roles, contributions, capabilities, credentials, education, and public contact links. Keep credentials unpublished until the verification URL and status are known. Update the [public résumé](./public/ethan-diederich-resume.pdf) when employment or education changes; use a public-safe PDF, not a private application copy.

## Publish a project

1. Copy the [case study template](./docs/case-study-template.md) to `src/content/projects/your-project-slug.md`. Use a unique lowercase hyphenated filename.
2. Fill in the title, executive summary, question, objectives, architecture, methods, findings, limitations, and next steps. Add an optional `source` URL to frontmatter for a source code link. Embed approved screenshots or charts with descriptive Markdown image text.
3. Keep status as `draft` or `in development` until ready. Only `published` entries get a static route, homepage listing, navigation preview and sitemap entry. Do not put private draft assets in the public directory or commit sensitive material to the repository.
4. Set status to `published`, run checks and build, then preview the homepage and `/projects/your-project-slug/`. Restore draft status and rebuild to withdraw a project.

## Deployment

The existing [GitHub Pages workflow](./.github/workflows/deploy.yml) checks, builds, and deploys the static output from main. The [Astro configuration](./astro.config.mjs), [root CNAME](./CNAME), and [deployable CNAME](./public/CNAME) use ethandiederich.dev. Local changes do not publish the site.

The separate [pilot planner](./docs/pilot-planner.md) retains its own setup and direct route; it is not listed as a portfolio project.
