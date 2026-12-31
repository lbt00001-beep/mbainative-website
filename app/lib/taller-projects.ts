import type { Category, TallerItem } from './taller';

export type TallerProject = {
  id: string;
  title: string;
  description: string;
  category: Category;
  date: string;
  order: number;
  coverId: string;
  poster?: string;
  items: TallerItem[];
};

const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true, ignorePunctuation: true });
export const normalizeTallerText = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Videos and their companion labs share a resource filename. Do not merge
// merely similar titles: different works must remain separate.
export function groupTallerProjects(items: TallerItem[]): TallerProject[] {
  const groups = new Map<string, {items: TallerItem[]; order: number}>();
  items.forEach((item, order) => {
    const key = item.category + ':' + (item.projectId ? 'project:' + item.projectId : (item.resource || item.slug));
    const group = groups.get(key);
    if (group) group.items.push(item);
    else groups.set(key, {items: [item], order});
  });
  return Array.from(groups, ([id, group]) => {
    const main = group.items.find(x => x.kind !== 'video') ?? group.items[0];
    const video = group.items.find(x => x.kind === 'video' && x.poster);
    // The atlas and film use different names for the same cell project.
    const title = main.resource === 'la-celula-por-dentro-r92.html'
      ? (group.items.find(x => x.kind === 'video')?.title ?? main.title)
      : main.title;
    return {
      id, title, description: main.description, category: main.category,
      date: group.items.reduce((date, item) => item.date > date ? item.date : date, main.date),
      order: group.order, coverId: main.slug, poster: video?.poster,
      items: [...group.items].sort((a,b) => kindOrder[a.kind] - kindOrder[b.kind] || collator.compare(a.title,b.title)),
    };
  });
}
const kindOrder = {video: 0, interactivo: 1, ficha: 2};
export function sortTallerProjects(projects: TallerProject[], sort: 'title' | 'date' | 'featured') {
  return [...projects].sort((a,b) => {
    if (sort === 'title') return collator.compare(a.title,b.title) || collator.compare(a.id,b.id);
    const date = b.date.localeCompare(a.date);
    if (date) return date;
    if (sort === 'featured') {
      const video = Number(b.items.some(x => x.kind === 'video')) - Number(a.items.some(x => x.kind === 'video'));
      if (video) return video;
    }
    return b.order - a.order || collator.compare(a.title,b.title);
  });
}
export function matchesTallerProject(project: TallerProject, query: string, kind: string, categoryLabel: string) {
  const q = normalizeTallerText(query);
  return (kind === 'all' || project.items.some(x => x.kind === kind)) &&
    (!q || normalizeTallerText([project.title, project.description, categoryLabel,
      ...project.items.flatMap(x => [x.title, x.description])].join(' ')).includes(q));
}
export function projectForItem(projects: TallerProject[], slug: string) {
  return projects.find(project => project.items.some(item => item.slug === slug));
}
