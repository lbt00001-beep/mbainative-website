"use client";
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {alternateRoute} from '@/lib/mbai-locale';
import { useEffect, useRef, useState } from 'react';

const spanishLinks = [
  ['/empresa-nativa-ia', 'Descubrir'], ['/arquitectura-solucion', 'Arquitectura'], ['/services', 'Servicios'],
  ['/mejores-practicas', 'Aprender'], ['/aplicaciones', 'Aplicaciones'], ['/taller', 'Taller'],
];
export default function Header() {
  const pathname = usePathname();
  const english=pathname==='/en'||pathname.startsWith('/en/');
  const links=english?[['/en/doctrine','Doctrine'],['/en/research','Research'],['/en/curriculum','Curriculum'],['/en/labs','Labs']]:spanishLinks;
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (open && event.key === 'Escape') { setOpenPath(null); button.current?.focus(); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return <header className="site-header">
    <div className="site-shell header-inner">
      <Link href={english?'/en':'/'} className="brand" aria-label={english?'MBAI Native, home':'MBAI Native, inicio'} onClick={() => setOpenPath(null)}>
        <Image src="/images/logo-mbainative-small.webp" alt="" width={147} height={80} priority className="brand-logo" />
        <span>MBAI <span className="text-blue-400">Native</span></span>
      </Link>
      <button ref={button} type="button" className="menu-toggle" aria-label={open ? (english?'Close menu':'Cerrar menú') : (english?'Open menu':'Abrir menú')}
        aria-expanded={open} aria-controls="navegacion-principal" onClick={() => setOpenPath(open ? null : pathname)}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d={open ? 'M6 6l12 12M6 18L18 6' : 'M4 6h16M4 12h16M4 18h16'} />
        </svg>
      </button>
      <nav id="navegacion-principal" aria-label={english?'Main navigation':'Navegación principal'} className={'site-nav' + (open ? ' is-open' : '')}>
        {links.map(([href, label]) => {
          const isCurrent = pathname === href || (href === '/taller' && pathname.startsWith('/taller/'))
            || (href === '/empresa-nativa-ia' && pathname.startsWith(href + '/'))
            || (href === '/aplicaciones' && (pathname.startsWith('/aplicaciones/') || pathname === '/intuiciones' || pathname.startsWith('/intuiciones/')));
          return <Link key={href} href={href} aria-current={isCurrent ? 'page' : undefined} onClick={() => setOpenPath(null)}>{label}</Link>;
        })}
        <Link href={alternateRoute(pathname)} hrefLang={english?'es':'en'} lang={english?'es':'en'} onClick={()=>setOpenPath(null)}>{english?'Español':'English'}</Link>
        <Link className="button button-small" href={english?'mailto:info@mbainative.com':'/contact'} onClick={() => setOpenPath(null)}>{english?'Contact us':'Hablemos de tu proyecto'} <span aria-hidden="true">↗</span></Link>
      </nav>
    </div>
  </header>;
}
