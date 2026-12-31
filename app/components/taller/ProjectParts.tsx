import Image from 'next/image';
import Link from 'next/link';
import {durationLabel, kindLabel, type TallerItem} from '@/lib/taller';
import type {TallerProject} from '@/lib/taller-projects';
import {Cover} from './Cover';
import styles from './taller.module.css';

export function ProjectCover({project}:{project:TallerProject}) {
  return project.poster
    ? <Image src={project.poster} alt="" width={960} height={540} unoptimized className={styles.poster}/>
    : <Cover category={project.category} id={project.coverId}/>;
}
export function formatAction(item:TallerItem) {
  return item.formatLabel ?? (item.kind === 'video' ? 'Ver vídeo' : item.kind === 'ficha' ? 'Leer ficha' : 'Explorar interactivo');
}
export function ProjectActions({items, exclude}:{items:TallerItem[];exclude?:string}) {
  const visible = items.filter(item => item.slug !== exclude);
  return <div className={styles.projectActions}>
    {visible.map((item, index) => {
      const sameKind = visible.filter(x => x.kind === item.kind);
      const suffix = sameKind.length > 1 ? ' · '+(sameKind.findIndex(x=>x.slug===item.slug)+1) : '';
      return <Link key={item.slug} href={'/taller/'+item.slug} prefetch={false}
        className={index === 0 ? styles.actionPrimary : styles.actionSecondary}>
        {item.kind === 'video' && <span aria-hidden="true">▶</span>}
        {formatAction(item)}{suffix}
        {item.kind === 'video' && item.durationSec ? ' · '+durationLabel(item.durationSec) : ''}
      </Link>;
    })}
  </div>;
}
