import Image from 'next/image';
import type {Category} from '@/lib/taller';

/** Original editorial illustrations. Every non-video entry has its own artwork. */
export function Cover({id,poster}:{category:Category;id:string;poster?:string}){
  return <Image src={poster??('/taller-covers/'+id+'.svg')} alt="" width={480} height={270}
    unoptimized style={{width:'100%',height:'100%',objectFit:'cover'}}/>;
}
