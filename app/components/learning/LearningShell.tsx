import Link from 'next/link';
import type {ReactNode} from 'react';
import {route,type Locale} from '@/lib/mbai-locale';
import {MBAI_RELEASE} from '@/data/mbai-release';
const labels={es:{doctrine:'Doctrina viva',principles:'Principios',research:'Investigación',curriculum:'Formación',schools:'Escuelas',labs:'Laboratorios'},en:{doctrine:'Living doctrine',principles:'Principles',research:'Research',curriculum:'Curriculum',schools:'Business schools',labs:'Labs'}} as const;
export default function LearningShell({locale,active,title,intro,children}:{locale:Locale;active:keyof typeof labels.es;title:string;intro:string;children:ReactNode}){
 return <article className="site-shell page-content learning-page" lang={locale}><header className="learning-heading"><p className="eyebrow">MBAI Native 2.0 · {locale==='es'?'Edición':'Edition'} {MBAI_RELEASE.version} · {MBAI_RELEASE.reviewDate}</p><h1>{title}</h1><p className="page-intro">{intro}</p></header><nav className="learning-nav" aria-label={locale==='es'?'Doctrina, investigación y formación':'Doctrine, research and learning'}>{Object.entries(labels[locale]).map(([key,label])=><Link key={key} href={route(key as keyof typeof labels.es,locale)} aria-current={active===key?'page':undefined}>{label}</Link>)}</nav>{children}</article>;
}
