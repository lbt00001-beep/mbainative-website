'use client';
import Link from "next/link";
import AppAttribution from "./AppAttribution";
import {MBAI_CREDIT} from '@/data/mbai-release';
import {usePathname} from 'next/navigation';

const SocialIcon = ({ href, label, children }: { href: string, label: string, children: React.ReactNode }) => (
  <a href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[--accent] transition-colors">
    {children}
  </a>
);

export default function Footer() {
  const pathname=usePathname();
  const locale=pathname==='/en'||pathname.startsWith('/en/')?'en':'es';
  if(locale==='en')return <footer className="bg-gray-900 text-white py-12 px-4"><div className="site-shell"><h2 className="text-2xl font-bold mb-4">MBAI Native</h2><p className="text-slate-300 mb-6">Research, doctrine and learning for leaders building human–AI organisations.</p><nav aria-label="Footer navigation" className="flex flex-wrap gap-6 mb-8">{[['/en','Home'],['/en/principles','Principles'],['/en/curriculum','Curriculum'],['/en/research','Research'],['/en/business-schools','Business schools'],['/en/labs','Labs']].map(([href,label])=><Link key={href} href={href}>{label}</Link>)}</nav><p className="mb-6"><a href="mailto:info@mbainative.com">info@mbainative.com</a> · Madrid, Spain</p><p data-app-credit className="text-sm text-slate-300 mb-6">{MBAI_CREDIT}</p><nav aria-label="Legal information in Spanish" className="flex flex-wrap gap-6 text-sm text-slate-300">{[['/privacidad','Privacy (Spanish)'],['/condiciones','Terms (Spanish)'],['/cookies','Cookies (Spanish)'],['/precisiones','Editorial scope (Spanish)']].map(([href,label])=><Link key={href} href={href} hrefLang="es">{label}</Link>)}</nav></div></footer>;
  return (
    <footer className="bg-gray-900 text-white py-12 px-4">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1">
          <h3 className="text-2xl font-bold mb-4">MBAI <span className="text-[--accent]">Native</span></h3>
          <p className="text-gray-400">
            Formando a la nueva generación de líderes en Inteligencia Artificial.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Navegación</h3>
          <ul className="space-y-2">
            <li><Link href="/" className="hover:text-[--accent] transition-colors">Inicio</Link></li>
            <li><Link href="/empresa-nativa-ia" className="hover:text-[--accent] transition-colors">Descubrir la empresa nativa en IA</Link></li>
            <li><Link href="/arquitectura-solucion" className="hover:text-[--accent] transition-colors">Arquitectura de la solución</Link></li>
            <li><Link href="/aplicaciones" className="hover:text-[--accent] transition-colors">Aplicaciones</Link></li>
            <li><Link href="/taller" className="hover:text-[--accent] transition-colors">Biblioteca del taller</Link></li>
            <li><Link href="/about" className="hover:text-[--accent] transition-colors">El proyecto</Link></li>
            <li><Link href="/services" className="hover:text-[--accent] transition-colors">Servicios</Link></li>
            <li><Link href="/contact" className="hover:text-[--accent] transition-colors">Contacto</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Contacto</h3>
          <p className="text-gray-400 mb-2">
            <span className="block">📍 Calle Romero Robledo, 14</span>
            <span className="block">28008-Madrid, España</span>
          </p>
          <p className="text-gray-400">
            ✉️ <a href="mailto:info@mbainative.com" className="hover:text-[--accent] transition-colors">info@mbainative.com</a>
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Síguenos</h3>
          <div className="flex space-x-4">
            <SocialIcon label="MBAI Native en X" href="https://x.com/MBAInative">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </SocialIcon>
            <SocialIcon label="MBAI Native en Instagram" href="https://www.instagram.com/mbainative">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
            </SocialIcon>
            <SocialIcon label="MBAI Native en Facebook" href="https://www.facebook.com/profile.php?id=61585617150280">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
            </SocialIcon>
            <SocialIcon label="MBAI Native en YouTube" href="https://www.youtube.com/channel/UCRDGzWUXnAA_r3AdIPq-Ekw">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
            </SocialIcon>
          </div>
        </div>
      </div>
      <div className="container mx-auto border-t border-gray-700 pt-8 mt-8">
        <p data-site-credit className="text-sm text-slate-300 mb-6">{MBAI_CREDIT}</p>
        <AppAttribution location="site-footer" />
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400">&copy; {new Date().getFullYear()} MBAI Native. Todos los derechos reservados.</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-gray-400">
            <Link href="/privacidad" className="hover:text-[--accent] transition-colors">
              Política de Privacidad
            </Link>
            <Link href="/condiciones" className="hover:text-[--accent] transition-colors">
              Condiciones de Uso
            </Link>
            <Link href="/cookies" className="hover:text-[--accent] transition-colors">
              Política de Cookies
            </Link>
            <Link href="/precisiones" className="hover:text-[--accent] transition-colors">
              Precisiones
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
