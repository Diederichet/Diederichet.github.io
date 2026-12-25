import type { APIRoute } from 'astro';
import { roles, experienceUrl } from '../data/profile';
import { publishedProjects } from '../data/projects';

export const GET: APIRoute = async ({ site }) => {
  const paths = ['/', '/about/', '/experience/', '/capabilities/',
    ...roles.map(role => experienceUrl(role.slug)),
    ...(await publishedProjects()).map(project => '/projects/' + project.id + '/'),
  ];
  const entries = paths.map(path => '<url><loc>' + new URL(path, site).href + '</loc></url>');
  return new Response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('') + '</urlset>', {
    headers: { 'Content-Type': 'application/xml' },
  });
};
