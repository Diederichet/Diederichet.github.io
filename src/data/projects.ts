import { getCollection } from 'astro:content';

export function publishedProjects() {
  return getCollection('projects', ({ data }) => data.status === 'published');
}
