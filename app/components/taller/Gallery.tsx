"use client";
import Link from 'next/link';
import Image from 'next/image';
import {useMemo, useState} from 'react';
import {catalog,categories,kindLabel,durationLabel,type Category,type TallerItem} from '@/lib/taller';
import {Cover} from './Cover';
import styles from './taller.module.css';

const normalize = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const topics = Object.entries(categories) as [Category,string][];
const featured = catalog.filter(x=>x.kind==='video' && x.poster).reduce((a,b)=>b.date>=a.date?b:a);
function Card({item}:{item:TallerItem}) {
  return <Link className={styles.card} href={'/taller/'+item.slug} prefetch={false}>
    <div className={styles.cover}>
      {item.poster ? <Image src={item.poster} alt="" width={960} height={540} unoptimized className={styles.poster}/> : <Cover category={item.category} id={item.slug}/>}
      {item.kind==='video' && <span className={styles.play} aria-hidden="true">▶</span>}
      <span className={styles.badge}>{kindLabel[item.kind]}{item.kind==='video' && item.durationSec ? ' · '+durationLabel(item.durationSec) : ''}</span>
    </div>
    <div className={styles.cardBody}>
      <span className={styles.topic}>{categories[item.category]}</span>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <span className={styles.cardAction}>{item.kind==='video'?'Ver vídeo':item.kind==='ficha'?'Abrir ficha':'Explorar'} <span aria-hidden="true">↗</span></span>
    </div>
  </Link>;
}
export default function Gallery() {
  const [topic,setTopic]=useState<Category|'all'>('all');
  const [kind,setKind]=useState('all');
  const [query,setQuery]=useState('');
  const [sort,setSort]=useState('featured');
  const [limit,setLimit]=useState(12);
  const filtered=useMemo(()=>{
    const q=normalize(query.trim());
    const list=catalog.filter(x=>(topic==='all'||x.category===topic)&&(kind==='all'||x.kind===kind)&&
      (!q||normalize(x.title+' '+x.description+' '+categories[x.category]).includes(q)));
    if(sort==='title')list.sort((a,b)=>a.title.localeCompare(b.title,'es'));
    else if(sort==='date')list.sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title,'es'));
    else list.sort((a,b)=>b.date.localeCompare(a.date)||Number(b.kind==='video')-Number(a.kind==='video')||catalog.indexOf(b)-catalog.indexOf(a));
    return list;
  },[topic,kind,query,sort]);
  const reset=()=>{setTopic('all');setKind('all');setQuery('');setLimit(12);};
  return <div className={styles.wrap}>
    <section className={styles.hero}>
      <div className={styles.heroArt} style={{backgroundImage:'url('+featured.poster+')'}} aria-hidden="true"/>
      <div className={styles.heroShade}/>
      <div className={styles.heroContent}>
        <div className={styles.kicker}><span/> MBAI NATIVE · TALLER</div>
        <h1>Biblioteca del taller</h1>
        <p>Películas, laboratorios y estudios para mirar de cerca, experimentar y sacar tus propias conclusiones.</p>
        <div className={styles.heroLinks}>
          <a className={styles.primary} href="#catalogo">Explorar el catálogo <span aria-hidden="true">↓</span></a>
          <Link className={styles.secondary} href={'/taller/'+featured.slug}>▶ &nbsp; Ver vídeo destacado</Link>
        </div>
      </div>
    </section>
    <section id="catalogo" className={styles.catalog}>
      <div className={styles.heading}>
        <div><div className={styles.kicker}><span/> EXPLORA</div><h2>Todo el catálogo</h2></div>
        <p>Elige un tema o una forma de explorar.</p>
      </div>
      <div className={styles.filters}>
        <label className={styles.search}><span aria-hidden="true">⌕</span>
          <input type="search" value={query} placeholder="Buscar por título o tema" onChange={e=>{setQuery(e.target.value);setLimit(12);}}/>
        </label>
        <label className={styles.select}>Formato
          <select value={kind} onChange={e=>{setKind(e.target.value);setLimit(12);}}>
            <option value="all">Todos</option><option value="video">Vídeos</option>
            <option value="interactivo">Interactivos</option><option value="ficha">Fichas documentales</option>
          </select>
        </label>
        <label className={styles.select}>Ordenar
          <select value={sort} onChange={e=>{setSort(e.target.value);setLimit(12);}}>
            <option value="featured">Destacados</option><option value="date">Más recientes</option><option value="title">Título A–Z</option>
          </select>
        </label>
      </div>
      <div className={styles.chips} aria-label="Filtrar por tema">
        <button type="button" aria-pressed={topic==='all'} onClick={()=>{setTopic('all');setLimit(12);}}>Todos los temas</button>
        {topics.map(([key,label])=><button type="button" key={key} aria-pressed={topic===key} onClick={()=>{setTopic(key);setLimit(12);}}>{label}</button>)}
      </div>
      <div className={styles.results} aria-live="polite">{filtered.length} {filtered.length===1?'resultado':'resultados'}
        {(topic!=='all'||kind!=='all'||query) && <button type="button" onClick={reset}>Limpiar filtros</button>}
      </div>
      {filtered.length ? <div className={styles.grid}>{filtered.slice(0,limit).map(x=><Card key={x.slug} item={x}/>)}</div>
        : <div className={styles.empty}>No hay resultados con esos filtros. <button type="button" onClick={reset}>Ver todo el catálogo</button></div>}
      <p className={styles.creditNote}>Las portadas son ilustraciones conceptuales o fotogramas de los vídeos. Cada obra incluye sus fuentes y créditos.</p>
      {limit<filtered.length && <div className={styles.more}><button type="button" onClick={()=>setLimit(n=>n+12)}>Mostrar más</button></div>}
    </section>
  </div>;
}
