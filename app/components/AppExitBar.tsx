"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AppExitBar() {
  const pathname = usePathname() || '';
  const isAppRoute =
    pathname.startsWith('/aplicaciones/') ||
    pathname === '/intuiciones' ||
    pathname.startsWith('/intuiciones/');

  if (!isAppRoute) return null;

  const isIntuitionLab = pathname.startsWith('/intuiciones/');

  return (
    <div
      className="pt-[80px] bg-[#0b1322] border-b border-slate-800/90 print:hidden"
      role="navigation"
      aria-label="Navegación de aplicaciones"
    >
      <div className="site-shell py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/aplicaciones"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-slate-800/90 hover:bg-blue-600 text-slate-100 border border-slate-700 hover:border-blue-500 transition-colors"
          >
            <span aria-hidden="true">←</span>
            <span>Volver a Aplicaciones</span>
          </Link>
          {isIntuitionLab && (
            <Link
              href="/intuiciones"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors"
            >
              <span>Ideas e Intuiciones</span>
            </Link>
          )}
        </div>
        <span className="text-xs text-slate-400 hidden sm:inline">
          Catálogo de Aplicaciones · MBAI Native
        </span>
      </div>
    </div>
  );
}
