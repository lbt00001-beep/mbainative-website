import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import SectionCatalog from '@/components/taller/SectionCatalog';
import {categories, type Category} from '@/lib/taller';

type Props = {params:Promise<{category:string}>};
function isCategory(value:string):value is Category {
  return Object.prototype.hasOwnProperty.call(categories,value);
}
export function generateStaticParams() {
  return Object.keys(categories).map(category=>({category}));
}
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {category}=await params;
  if (!isCategory(category)) return {};
  return {title:categories[category]+' · Taller', description:'Obras, vídeos y laboratorios de '+categories[category]+' en MBAI Native.',
    alternates:{canonical:'/taller/seccion/'+category}};
}
export default async function TallerSectionPage({params}:Props) {
  const {category}=await params;
  if (!isCategory(category)) notFound();
  return <SectionCatalog key={category} category={category}/>;
}
