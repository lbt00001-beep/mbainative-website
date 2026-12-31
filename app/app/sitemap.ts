import type { MetadataRoute } from 'next';
import { SITE_URL, pages } from '@/lib/seo';
import {learningRoutes} from '@/lib/mbai-locale';
import {catalog,categories} from '@/lib/taller';
export default function sitemap(): MetadataRoute.Sitemap {
  return [...Object.keys(pages), '/taller', ...Object.keys(categories).map(category=>'/taller/seccion/'+category), ...catalog.map(item=>'/taller/'+item.slug), '/aplicaciones/observatorio-electoral', '/plan-de-marketing/index.html', '/benchmarks-ia/index.html', '/evolucion/index.html', '/restaurador-super8/index.html'].map(path => ({
    url: SITE_URL + path, alternates: {languages: Object.fromEntries((Object.values(learningRoutes).find(pair=>pair.includes(path as never))??[]).map((p,i)=>[i===0?'es':'en',SITE_URL+p]))}, changeFrequency: path === '/mejores-practicas/noticias' ? 'daily' : 'monthly', priority: path === '/' ? 1 : path === '/aplicaciones' ? 0.9 : 0.7,
  }));
}
