"use client";
import Link from 'next/link';
import {useMemo, useState} from 'react';
import {catalog,categories,type Category} from '@/lib/taller';
import {groupTallerProjects,matchesTallerProject,sortTallerProjects,type TallerProject} from '@/lib/taller-projects';
import {ProjectActions,ProjectCover} from './ProjectParts';
import styles from './taller.module.css';

const topics = Object.entries(categories) as [Category,string][];
const projects = groupTallerProjects(catalog);
const featured = catalog.filter(x=>x.kind==='video' && x.poster).reduce((a,b)=>b.date>=a.date?b:a);

function Card({project}:{project:TallerProject}) {
  const entry = project.items[0];
  return <article className={styles.card}>
    <Link href={'/taller/'+entry.slug} prefetch={false} className={styles.cover} aria-label={'Abrir '+project.title}>
      <ProjectCover project={project}/>
      <span className={styles.badge}>{project.items.length > 1 ? project.items.length+' formatos' : entry.kind==='video' ? 'Vídeo' : entry.kind==='ficha' ? 'Ficha' : 'Interactivo'}</span>
    </Link>
    <div className={styles.cardBody}>
      <span className={styles.topic}>{categories[project.category]}</span>
      <h3><Link href={'/taller/'+entry.slug} prefetch={false}>{project.title}</Link></h3>
      <p>{project.description}</p>
      <ProjectActions items={project.items}/>
    </div>
  </article>;
}
export default function Gallery() {
  const [kind,setKind]=useState('all');
  const [query,setQuery]=useState('');
  const [sort,setSort]=useState<'featured'|'date'|'title'>('featured');
  const [limit,setLimit]=useState(12);
  const filtered=useMemo(()=>sortTallerProjects(projects.filter(project =>
    matchesTallerProject(project,query,kind,categories[project.category])),sort),[kind,query,sort]);
  const reset=()=>{setKind('all');setQuery('');setLimit(12);};
  return <div className={styles.wrap}>
    <section className={styles.hero}>
      <div className={styles.heroArt} style={{backgroundImage:'url('+featured.poster+')'}} aria-hidden="true"/>
      <div className={styles.heroShade}/>
      <div className={styles.heroContent}>
        <div className={styles.kicker}><span/> MBAI NATIVE · TALLER</div>
        <h1>Biblioteca del taller</h1>
        <p>Películas, laboratorios y estudios para mirar de cerca, experimentar y sacar tus propias conclusiones.</p>
        <div className={styles.heroLinks}>
          <a className={styles.primary} href="#secciones">Explorar por secciones <span aria-hidden="true">↓</span></a>
          <a className={styles.secondary} href="#catalogo">Ver todo el catálogo ↓</a>
        </div>
      </div>
    </section>
    <section id="secciones" className={styles.catalog}>
      <div className={styles.heading}>
        <div><div className={styles.kicker}><span/> EXPLORA</div><h2>Secciones</h2></div>
        <p>Entra en una sección para ver sus obras en una lista ordenada.</p>
      </div>
      <nav className={styles.sectionGrid} aria-label="Secciones del taller">
        {topics.map(([key,label])=><Link className={styles.sectionTile} href={'/taller/seccion/'+key} key={key} prefetch={false}>
          <strong>{label}</strong><span>{projects.filter(x=>x.category===key).length} obras <span aria-hidden="true">→</span></span>
        </Link>)}
      </nav>
    </section>
    <section id="catalogo" className={styles.catalog}>
      <div className={styles.heading}>
        <div><div className={styles.kicker}><span/> BIBLIOTECA</div><h2>Todo el catálogo</h2></div>
        <p>Una ficha por obra, con sus formatos disponibles.</p>
      </div>
      <div className={styles.filters}>
        <label className={styles.search}><span aria-hidden="true">⌕</span>
          <input type="search" aria-label="Buscar en el catálogo" value={query} placeholder="Buscar por título o tema" onChange={e=>{setQuery(e.target.value);setLimit(12);}}/>
        </label>
        <label className={styles.select}>Formato
          <select value={kind} onChange={e=>{setKind(e.target.value);setLimit(12);}}>
            <option value="all">Todos</option><option value="video">Vídeos</option>
            <option value="interactivo">Interactivos</option><option value="ficha">Fichas documentales</option>
          </select>
        </label>
        <label className={styles.select}>Ordenar
          <select value={sort} onChange={e=>{setSort(e.target.value as typeof sort);setLimit(12);}}>
            <option value="featured">Destacados</option><option value="date">Más recientes</option><option value="title">Título A–Z</option>
          </select>
        </label>
      </div>
      <div className={styles.results} aria-live="polite">{filtered.length} {filtered.length===1?'obra':'obras'}
        {(kind!=='all'||query) && <button type="button" onClick={reset}>Limpiar filtros</button>}
      </div>
      {filtered.length ? <div className={styles.grid}>{filtered.slice(0,limit).map(project=><Card key={project.id} project={project}/>)}</div>
        : <div className={styles.empty}>No hay resultados con esos filtros. <button type="button" onClick={reset}>Ver todo el catálogo</button></div>}
      <p className={styles.creditNote}>Las portadas son ilustraciones conceptuales o fotogramas de los vídeos. Cada obra incluye sus fuentes y créditos.</p>
      {limit<filtered.length && <div className={styles.more}><button type="button" onClick={()=>setLimit(n=>n+12)}>Mostrar más</button></div>}
    </section>
  </div>;
}
