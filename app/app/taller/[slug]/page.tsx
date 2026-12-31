import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {catalog,categories,findItem,kindLabel,durationLabel} from '@/lib/taller';
import {groupTallerProjects,projectForItem} from '@/lib/taller-projects';
import {ProjectActions,ProjectCover} from '@/components/taller/ProjectParts';
import VideoPlayer from '@/components/taller/VideoPlayer';
import styles from '@/components/taller/taller.module.css';

type Props = {params:Promise<{slug:string}>};
const projects=groupTallerProjects(catalog);
export function generateStaticParams(){return catalog.map(x=>({slug:x.slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const item=findItem((await params).slug);
  return item ? {title:item.title,description:item.description,alternates:{canonical:'/taller/'+item.slug}} : {};
}
export default async function TallerDetail({params}:Props){
  const item=findItem((await params).slug);
  if(!item)notFound();
  const project=projectForItem(projects,item.slug);
  const related=projects.filter(x=>x.category===item.category && x.id!==project?.id).slice(0,3);
  const siblings=project?.items.filter(x=>x.slug!==item.slug) ?? [];
  return <div className={styles.detail}>
    <div className={styles.breadcrumbs}>
      <Link href="/taller#catalogo" className={styles.back}>← Biblioteca</Link>
      <Link href={'/taller/seccion/'+item.category} className={styles.back}>{categories[item.category]} →</Link>
    </div>
    <div className={styles.detailHeading}>
      <div className={styles.kicker}><span/> {categories[item.category]} · {kindLabel[item.kind]}{item.kind==='video' && item.durationSec ? ' · '+durationLabel(item.durationSec) : ''}</div>
      <h1>{item.title}</h1><p>{item.description}</p>
    </div>
    {siblings.length>0 && <aside className={styles.otherFormats}>
      <strong>Esta obra también está disponible en</strong><ProjectActions items={siblings}/>
    </aside>}
    {item.kind==='video' ? <VideoPlayer item={item}/> : <>
      <div className={styles.viewerBar}><span>{item.kind==='ficha'?'Ficha y fuentes':'Laboratorio y lectura'}</span>
        <a href={'/taller/recursos/'+item.slug} target="_blank" rel="noopener noreferrer">Abrir en otra pestaña ↗</a></div>
      <iframe className={styles.viewer} title={item.title} src={'/taller/recursos/'+item.slug}
        sandbox="allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox"/>
    </>}
    {item.kind==='video' && item.resource && <a className={styles.driveLink} href={'/taller/recursos/'+item.slug} target="_blank" rel="noopener noreferrer">Consultar fuentes y créditos ↗</a>}
    <section className={styles.related}><h2>Otras obras de la sección</h2><div className={styles.relatedGrid}>
      {related.map(x=><Link className={styles.relatedCard} href={'/taller/'+x.items[0].slug} key={x.id} prefetch={false}>
        <div className={styles.miniCover}><ProjectCover project={x}/></div>
        <div><small>{x.items.length>1 ? x.items.length+' formatos' : kindLabel[x.items[0].kind]}</small><h3>{x.title}</h3></div>
      </Link>)}
    </div></section>
  </div>;
}
