import data from '@/data/taller-catalog.json';

export const categories = {
  industria: 'IA e industria',
  empresa: 'Empresa y MBA',
  economia: 'Economía y sociedad',
  ciencia: 'Ciencia y filosofía',
  historia: 'Historia y patrimonio',
  educacion: 'Educación y familia',
} as const;
export type Category = keyof typeof categories;
export type TallerItem = {
  slug: string; title: string; category: Category; kind: 'interactivo' | 'ficha' | 'video';
  description: string; date: string; resource?: string; media?: string; poster?: string; driveId?: string; durationSec?: number; projectId?: string; formatLabel?: string;
};
export const catalog = data as TallerItem[];
export const findItem = (slug: string) => catalog.find(item => item.slug === slug);
export const kindLabel = { interactivo: 'Experiencia interactiva', ficha: 'Ficha documental', video: 'Vídeo' } as const;

export function durationLabel(seconds?:number){
  if(!seconds || seconds<1)return '';
  const n=Math.round(seconds);
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
