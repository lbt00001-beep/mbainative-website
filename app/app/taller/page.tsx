import type {Metadata} from 'next';
import Gallery from '@/components/taller/Gallery';
export const metadata: Metadata = {
  title:'Biblioteca del taller',
  description:'Vídeos, estudios y laboratorios interactivos de MBAI Native sobre IA, economía, ciencia, historia y aprendizaje.',
  alternates:{canonical:'/taller'},
};
export default function TallerPage(){return <Gallery/>;}
