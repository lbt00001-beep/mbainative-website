import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {catalog,categories,findItem,kindLabel,durationLabel} from '@/lib/taller';
import {Cover} from '@/components/taller/Cover';
import VideoPlayer from '@/components/taller/VideoPlayer';
import styles from '@/components/taller/taller.module.css';

type Props = {params:Promise<{slug:string}>};
export function generateStaticParams(){return catalog.map(x=>({slug:x.slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const item=findItem((await params).slug);
  return item ? {title:item.title,description:item.description,alternates:{canonical:'/taller/'+item.slug}} : {};
}
export default async function TallerDetail({params}:Props){
  const item=findItem((await params).slug);
  if(!item)notFound();
  const related=catalog.filter(x=>x.category===item.category&&x.slug!==item.slug).slice(0,3);
  return <div className={styles.detail}>
    <Link href="/taller#catalogo" className={styles.back}>← Volver a la biblioteca</Link>
    <div className={styles.detailHeading}>
      <div className={styles.kicker}><span/> {categories[item.category]} · {kindLabel[item.kind]}{item.kind==='video' && item.durationSec ? ' · '+durationLabel(item.durationSec) : ''}</div>
      <h1>{item.title}</h1><p>{item.description}</p>
    </div>
    {item.kind==='video' ? <VideoPlayer item={item}/> : <>
      <div className={styles.viewerBar}><span>{item.kind==='ficha'?'Ficha y fuentes':'Laboratorio y lectura'}</span>
        <a href={'/taller/recursos/'+item.slug} target="_blank" rel="noopener noreferrer">Abrir en otra pestaña ↗</a></div>
      <iframe className={styles.viewer} title={item.title} src={'/taller/recursos/'+item.slug}
        sandbox="allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox"/>
    </>}
    {item.kind==='video' && item.resource && <a className={styles.driveLink} href={'/taller/recursos/'+item.slug} target="_blank" rel="noopener noreferrer">Consultar fuentes y créditos ↗</a>}
    <section className={styles.related}><h2>Seguir explorando</h2><div className={styles.relatedGrid}>
      {related.map(x=><Link className={styles.relatedCard} href={'/taller/'+x.slug} key={x.slug} prefetch={false}>
        <div className={styles.miniCover}><Cover category={x.category} id={x.slug} poster={x.poster}/></div>
        <div><small>{kindLabel[x.kind]}</small><h3>{x.title}</h3></div>
      </Link>)}
    </div></section>
  </div>;
}
