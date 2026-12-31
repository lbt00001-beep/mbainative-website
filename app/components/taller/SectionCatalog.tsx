"use client";
import Link from 'next/link';
import {useMemo, useState} from 'react';
import {catalog,categories,type Category} from '@/lib/taller';
import {groupTallerProjects,matchesTallerProject,sortTallerProjects} from '@/lib/taller-projects';
import {ProjectActions,ProjectCover} from './ProjectParts';
import styles from './taller.module.css';

const projects = groupTallerProjects(catalog);
export default function SectionCatalog({category}:{category:Category}) {
  const [query,setQuery]=useState('');
  const [kind,setKind]=useState('all');
  const [sort,setSort]=useState<'title'|'date'>('title');
  const all=useMemo(()=>projects.filter(p=>p.category===category),[category]);
  const results=useMemo(()=>sortTallerProjects(all.filter(p=>matchesTallerProject(p,query,kind,categories[category])),sort),
    [all,query,kind,sort,category]);
  const reset=()=>{setQuery('');setKind('all');};
  return <div className={styles.wrap}>
    <Link href="/taller#secciones" className={styles.back}>← Todas las secciones</Link>
    <div className={styles.heading}>
      <div><div className={styles.kicker}><span/> SECCIÓN DEL TALLER</div><h1>{categories[category]}</h1></div>
      <p>Lista de todas las obras y sus formatos disponibles.</p>
    </div>
    <nav className={styles.chips} aria-label="Cambiar de sección">
      <Link href="/taller#catalogo">Todo el catálogo</Link>
      {(Object.entries(categories) as [Category,string][]).map(([key,label])=><Link key={key} href={'/taller/seccion/'+key}
        aria-current={key===category?'page':undefined} prefetch={false}>{label}</Link>)}
    </nav>
    <div className={styles.filters}>
      <label className={styles.search}><span aria-hidden="true">⌕</span>
        <input type="search" aria-label="Buscar en la sección" placeholder="Buscar en esta sección" value={query} onChange={e=>setQuery(e.target.value)}/>
      </label>
      <label className={styles.select}>Formato<select value={kind} onChange={e=>setKind(e.target.value)}>
        <option value="all">Todos</option><option value="video">Vídeos</option><option value="interactivo">Interactivos</option><option value="ficha">Fichas documentales</option>
      </select></label>
      <label className={styles.select}>Ordenar<select value={sort} onChange={e=>setSort(e.target.value as typeof sort)}>
        <option value="title">Título A–Z</option><option value="date">Más recientes</option>
      </select></label>
    </div>
    <div className={styles.results} aria-live="polite">{results.length} de {all.length} obras
      {(query||kind!=='all') && <button type="button" onClick={reset}>Limpiar filtros</button>}
    </div>
    {results.length ? <ol className={styles.projectList}>
      {results.map((project,index)=><li className={styles.projectRow} key={project.id}>
        <span className={styles.rowNumber} aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
        <div className={styles.rowCover}><ProjectCover project={project}/></div>
        <div className={styles.rowContent}>
          <h2><Link href={'/taller/'+project.items[0].slug} prefetch={false}>{project.title}</Link></h2>
          <p>{project.description}</p>
          <ProjectActions items={project.items}/>
        </div>
      </li>)}
    </ol> : <div className={styles.empty}>No hay obras con esos filtros. <button type="button" onClick={reset}>Limpiar filtros</button></div>}
  </div>;
}
